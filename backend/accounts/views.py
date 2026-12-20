import json
import random
import re
import urllib.error
import urllib.request
from datetime import timedelta
from urllib.parse import urlparse

from django.apps import apps
from django.conf import settings
from django.contrib.auth.hashers import check_password, make_password
from django.contrib.auth.models import User, update_last_login
from django.core.mail import send_mail
from django.core.signing import BadSignature, SignatureExpired, TimestampSigner
from django.db import IntegrityError, transaction
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .models import EmailOTP, UserProfile, normalize_indian_phone

signer = TimestampSigner()
OTP_EXPIRY_MINUTES = 10
MAX_OTP_ATTEMPTS = 5
PHONE_TOKEN_EXPIRY_MINUTES = 15


class _NoRedirectHandler(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def fetch_phone_email_json(user_json_url):
    if not isinstance(user_json_url, str) or not user_json_url.strip():
        raise ValueError("Missing user_json_url.")

    url = user_json_url.strip()
    parsed = urlparse(url)
    if (
        parsed.scheme != "https"
        or parsed.hostname != "user.phone.email"
        or parsed.port not in (None, 443)
        or parsed.username is not None
        or parsed.password is not None
        or not parsed.path.endswith(".json")
    ):
        raise ValueError("Invalid Phone.Email verification URL.")

    opener = urllib.request.build_opener(_NoRedirectHandler())
    req = urllib.request.Request(
        url,
        headers={"Accept": "application/json", "User-Agent": "SquirellBackend/1.0"},
    )
    with opener.open(req, timeout=10) as resp:
        raw = resp.read(65536)
    return json.loads(raw.decode("utf-8"))


def normalize_verified_phone(country_code, phone_number):
    cc_digits = re.sub(r"\D", "", str(country_code or ""))
    num_digits = re.sub(r"\D", "", str(phone_number or ""))
    if not num_digits:
        return None
    if cc_digits == "91" and len(num_digits) == 10:
        return f"+91{num_digits}"
    if cc_digits == "91" and num_digits.startswith("91") and len(num_digits) == 12:
        return f"+{num_digits}"
    if not cc_digits and len(num_digits) == 10:
        return f"+91{num_digits}"
    return f"+{cc_digits}{num_digits}" if cc_digits else normalize_indian_phone(num_digits)


def find_profile_by_phone(norm_phone):
    if not norm_phone:
        return None
    candidates = [norm_phone]
    if norm_phone.startswith("+91") and len(norm_phone) == 13:
        candidates.append(norm_phone[3:])
    return (
        UserProfile.objects.select_related("user")
        .filter(phone__in=candidates)
        .first()
    )


def get_auth_token(user):
    try:
        if apps.is_installed("rest_framework.authtoken"):
            Token = apps.get_model("authtoken", "Token")
            token, _ = Token.objects.get_or_create(user=user)
            return token.key
    except Exception:
        pass
    return signer.sign(f"user:{user.pk}")


def get_user_from_request(request):
    if getattr(request, "user", None) and request.user.is_authenticated:
        return request.user

    auth_header = request.headers.get("Authorization", "")
    if not auth_header:
        return None

    parts = auth_header.split()
    raw_token = parts[1] if len(parts) == 2 else parts[0]

    try:
        if apps.is_installed("rest_framework.authtoken"):
            Token = apps.get_model("authtoken", "Token")
            token_obj = Token.objects.select_related("user").filter(key=raw_token).first()
            if token_obj:
                return token_obj.user
    except Exception:
        pass

    try:
        unsigned = signer.unsign(raw_token, max_age=60 * 60 * 24 * 30)
        if unsigned.startswith("user:"):
            user_id = int(unsigned.split(":", 1)[1])
            return User.objects.filter(pk=user_id).first()
    except Exception:
        pass

    return None


def serialize_user(user):
    profile = getattr(user, "profile", None)
    full_name = (user.first_name or user.get_full_name() or user.username or "").strip()
    return {
        "id": user.id,
        "full_name": full_name,
        "name": full_name,
        "username": user.username,
        "email": user.email,
        "phone": profile.phone if profile else "",
        "is_email_verified": profile.is_email_verified if profile else False,
        "is_phone_verified": profile.is_phone_verified if profile else False,
    }


def generate_unique_username(email):
    base = email.split("@")[0][:24] or "user"
    username = base
    counter = 1
    while User.objects.filter(username__iexact=username).exists():
        username = f"{base}{counter}"
        counter += 1
    return username


# 0A. PHONE.EMAIL - VERIFY SIM OTP (LOGIN IF REGISTERED, ELSE RETURN SIGNED TOKEN FOR SIGNUP)
@api_view(["POST"])
@permission_classes([AllowAny])
def phone_email_verify(request):
    user_json_url = request.data.get("user_json_url") or ""

    try:
        payload = fetch_phone_email_json(user_json_url)
    except ValueError as exc:
        return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, UnicodeDecodeError):
        return Response(
            {"error": "Could not verify phone number with Phone.Email. Please try again."},
            status=status.HTTP_502_BAD_GATEWAY,
        )

    country_code = payload.get("user_country_code") or ""
    phone_number = payload.get("user_phone_number") or ""
    first_name = (payload.get("user_first_name") or "").strip()
    last_name = (payload.get("user_last_name") or "").strip()

    norm_phone = normalize_verified_phone(country_code, phone_number)
    if not norm_phone or len(norm_phone) > 15:
        return Response(
            {"error": "Verified phone number not found in Phone.Email response."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    profile = find_profile_by_phone(norm_phone)
    if profile:
        if not profile.is_phone_verified:
            profile.is_phone_verified = True
            profile.save(update_fields=["is_phone_verified"])
        user = profile.user
        update_last_login(None, user)
        token = get_auth_token(user)
        return Response(
            {
                "verified": True,
                "is_new_user": False,
                "phone": norm_phone,
                "message": "Phone verified & login successful!",
                "token": token,
                "user": serialize_user(user),
            },
            status=status.HTTP_200_OK,
        )

    suggested_name = f"{first_name} {last_name}".strip()
    phone_token = signer.sign_object(
        {"phone": norm_phone, "purpose": "phone_email_verified"}
    )
    return Response(
        {
            "verified": True,
            "is_new_user": True,
            "phone": norm_phone,
            "suggested_name": suggested_name,
            "phone_token": phone_token,
            "message": "Phone verified! Complete your details to create your account.",
        },
        status=status.HTTP_200_OK,
    )


# 0B. PHONE.EMAIL - CREATE ACCOUNT USING VERIFIED PHONE TOKEN
@api_view(["POST"])
@permission_classes([AllowAny])
def phone_email_signup(request):
    full_name = (request.data.get("full_name") or request.data.get("name") or "").strip()
    email = (request.data.get("email") or "").strip().lower()
    password = request.data.get("password") or ""
    phone_token = request.data.get("phone_token") or ""

    if not phone_token:
        return Response(
            {"error": "Please verify your mobile number using OTP first."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        payload = signer.unsign_object(
            phone_token, max_age=PHONE_TOKEN_EXPIRY_MINUTES * 60
        )
    except SignatureExpired:
        return Response(
            {"error": "Phone verification expired. Please verify your number again."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    except BadSignature:
        return Response(
            {"error": "Invalid phone verification token. Please verify again."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if payload.get("purpose") != "phone_email_verified" or not payload.get("phone"):
        return Response(
            {"error": "Invalid phone verification token."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    phone = payload["phone"]

    if not full_name or not email or "@" not in email:
        return Response(
            {"error": "Full name and valid Gmail address are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if len(password) < 6:
        return Response(
            {"error": "Password must be at least 6 characters long."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if User.objects.filter(email__iexact=email).exists():
        return Response(
            {"error": "An account with this Gmail already exists. Please switch to Login."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if find_profile_by_phone(phone):
        return Response(
            {"error": "This mobile number is already registered. Please switch to Login."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        with transaction.atomic():
            user = User(
                username=generate_unique_username(email),
                email=email,
                first_name=full_name,
            )
            user.set_password(password)
            user.save()

            UserProfile.objects.create(
                user=user,
                phone=phone,
                is_email_verified=False,
                is_phone_verified=True,
            )
    except IntegrityError:
        return Response(
            {"error": "This Gmail or mobile number is already registered."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    update_last_login(None, user)
    token = get_auth_token(user)
    return Response(
        {
            "message": "Account created successfully!",
            "token": token,
            "user": serialize_user(user),
        },
        status=status.HTTP_201_CREATED,
    )


# 1. SIGNUP - STEP 1: SEND OTP (Unique Gmail + Unique +91 Mobile)
@api_view(["POST"])
@permission_classes([AllowAny])
def send_otp(request):
    full_name = (request.data.get("full_name") or request.data.get("name") or "").strip()
    email = (request.data.get("email") or "").strip().lower()
    raw_phone = request.data.get("phone") or ""
    password = request.data.get("password") or ""

    phone = normalize_indian_phone(raw_phone)
    if not full_name or not email or not phone or not phone.startswith("+91") or len(phone) != 13:
        return Response(
            {"error": "Full name, valid Gmail, and 10-digit +91 mobile number are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if len(password) < 6:
        return Response(
            {"error": "Password must be at least 6 characters long."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if User.objects.filter(email__iexact=email).exists():
        return Response(
            {"error": "An account with this Gmail already exists. Please switch to Login."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    raw_10 = phone.replace("+91", "")
    if UserProfile.objects.filter(phone__in=[phone, raw_10]).exists():
        return Response(
            {"error": "This +91 mobile number is already registered with another account."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    otp = f"{random.randint(100000, 999999)}"
    EmailOTP.objects.filter(email__iexact=email, purpose="signup").delete()

    otp_record = EmailOTP.objects.create(
        email=email,
        otp_hash=make_password(otp),
        purpose="signup",
        name=full_name,
        phone=phone,
        password_hash=make_password(password),
        expires_at=timezone.now() + timedelta(minutes=OTP_EXPIRY_MINUTES),
    )

    try:
        send_mail(
            subject="Squirrel - Verify Your Account OTP",
            message=(
                f"Hi {full_name},\n\n"
                f"Your Squirrel verification OTP is: {otp}\n"
                f"This OTP is valid for {OTP_EXPIRY_MINUTES} minutes."
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
            fail_silently=False,
        )
    except Exception as exc:
        otp_record.delete()
        return Response(
            {"error": f"Failed to send OTP email: {str(exc)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    otp_token = signer.sign_object(
        {"otp_id": otp_record.id, "email": email, "purpose": "signup"}
    )

    return Response(
        {
            "message": "OTP sent to your Gmail.",
            "otp_token": otp_token,
            "email": email,
        },
        status=status.HTTP_200_OK,
    )


# 2. SIGNUP - STEP 2: VERIFY OTP & CREATE ACCOUNT
@api_view(["POST"])
@permission_classes([AllowAny])
def verify_otp(request):
    otp = (request.data.get("otp") or "").strip()
    otp_token = request.data.get("otp_token") or ""
    email = (request.data.get("email") or "").strip().lower()

    if not otp:
        return Response({"error": "Please enter the 6-digit OTP."}, status=status.HTTP_400_BAD_REQUEST)

    otp_record = None
    if otp_token:
        try:
            payload = signer.unsign_object(otp_token, max_age=OTP_EXPIRY_MINUTES * 60)
            if payload.get("purpose") == "signup":
                otp_record = EmailOTP.objects.filter(
                    id=payload.get("otp_id"), purpose="signup"
                ).first()
        except SignatureExpired:
            return Response({"error": "OTP expired. Please resend OTP."}, status=status.HTTP_400_BAD_REQUEST)
        except BadSignature:
            return Response({"error": "Invalid OTP session. Please try again."}, status=status.HTTP_400_BAD_REQUEST)
    elif email:
        otp_record = (
            EmailOTP.objects.filter(email__iexact=email, purpose="signup")
            .order_by("-created_at")
            .first()
        )

    if not otp_record:
        return Response({"error": "OTP session not found. Please request a new OTP."}, status=status.HTTP_400_BAD_REQUEST)

    if timezone.now() > otp_record.expires_at:
        otp_record.delete()
        return Response({"error": "OTP expired. Please request a new OTP."}, status=status.HTTP_400_BAD_REQUEST)

    if otp_record.attempts >= MAX_OTP_ATTEMPTS:
        otp_record.delete()
        return Response({"error": "Too many wrong attempts. Please request a new OTP."}, status=status.HTTP_400_BAD_REQUEST)

    if not check_password(otp, otp_record.otp_hash):
        otp_record.attempts += 1
        otp_record.save(update_fields=["attempts"])
        return Response({"error": "Invalid OTP. Please check your Gmail."}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(email__iexact=otp_record.email).exists():
        otp_record.delete()
        return Response(
            {"error": "An account with this Gmail already exists. Please login."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    raw_10 = otp_record.phone.replace("+91", "")
    if otp_record.phone and UserProfile.objects.filter(phone__in=[otp_record.phone, raw_10]).exists():
        otp_record.delete()
        return Response(
            {"error": "This +91 mobile number is already registered."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        with transaction.atomic():
            user = User(
                username=generate_unique_username(otp_record.email),
                email=otp_record.email,
                first_name=otp_record.name,
            )
            user.password = otp_record.password_hash
            user.save()

            UserProfile.objects.create(
                user=user,
                phone=otp_record.phone,
                is_email_verified=True,
            )
            otp_record.delete()
    except IntegrityError:
        return Response(
            {"error": "This Gmail or +91 mobile number is already registered."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    update_last_login(None, user)
    token = get_auth_token(user)
    return Response(
        {
            "message": "Account created successfully!",
            "token": token,
            "user": serialize_user(user),
        },
        status=status.HTTP_201_CREATED,
    )


# 3. LOGIN (Supports Gmail OR +91 Mobile)
@api_view(["POST"])
@permission_classes([AllowAny])
def login_user(request):
    identifier = (request.data.get("identifier") or request.data.get("email") or "").strip()
    if identifier and "@" not in identifier:
        digits = "".join(ch for ch in identifier if ch.isdigit())
        if len(digits) >= 10:
            last10 = digits[-10:]
            prof = UserProfile.objects.filter(phone__endswith=last10).select_related("user").first()
            if prof and prof.user and prof.user.email:
                identifier = prof.user.email
    password = request.data.get("password") or ""

    if not identifier or not password:
        return Response(
            {"error": "Please enter your Gmail or +91 mobile number and password."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = None
    if "@" in identifier:
        user = User.objects.select_related("profile").filter(email__iexact=identifier.lower()).first()
    else:
        norm_phone = normalize_indian_phone(identifier)
        if norm_phone:
            raw_10 = norm_phone.replace("+91", "")
            profile = (
                UserProfile.objects.select_related("user")
                .filter(phone__in=[norm_phone, raw_10])
                .first()
            )
            if profile:
                user = profile.user

    if not user:
        return Response(
            {"error": "Invalid Gmail/mobile or password."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    if not user.check_password(password):
        if user.password == password:
            user.set_password(password)
            user.save(update_fields=["password"])
        else:
            return Response(
                {"error": "Invalid Gmail/mobile or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

    update_last_login(None, user)
    token = get_auth_token(user)
    return Response(
        {
            "message": "Login successful!",
            "token": token,
            "user": serialize_user(user),
        },
        status=status.HTTP_200_OK,
    )


# 4. FORGOT PASSWORD - STEP 1: SEND OTP TO REGISTERED GMAIL
@api_view(["POST"])
@permission_classes([AllowAny])
def forgot_password_send_otp(request):
    email = (request.data.get("email") or "").strip().lower()
    if not email:
        return Response(
            {"error": "Please enter your registered Gmail address."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = User.objects.filter(email__iexact=email).first()
    if not user:
        return Response(
            {"error": "No account found with this Gmail address."},
            status=status.HTTP_404_NOT_FOUND,
        )

    otp = f"{random.randint(100000, 999999)}"
    EmailOTP.objects.filter(email__iexact=email, purpose="forgot_password").delete()

    otp_record = EmailOTP.objects.create(
        email=email,
        otp_hash=make_password(otp),
        purpose="forgot_password",
        expires_at=timezone.now() + timedelta(minutes=OTP_EXPIRY_MINUTES),
    )

    try:
        send_mail(
            subject="Squirrel - Password Reset OTP",
            message=(
                f"Hi {user.first_name or 'User'},\n\n"
                f"Your Squirrel password reset OTP is: {otp}\n"
                f"This OTP is valid for {OTP_EXPIRY_MINUTES} minutes."
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )
    except Exception as exc:
        otp_record.delete()
        return Response(
            {"error": f"Failed to send reset OTP: {str(exc)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    reset_token = signer.sign_object(
        {"otp_id": otp_record.id, "email": user.email, "purpose": "forgot_password"}
    )

    return Response(
        {
            "message": "Password reset OTP sent to your Gmail.",
            "reset_token": reset_token,
            "email": user.email,
        },
        status=status.HTTP_200_OK,
    )


# 5. FORGOT PASSWORD - STEP 2: VERIFY OTP & SET NEW PASSWORD
@api_view(["POST"])
@permission_classes([AllowAny])
def forgot_password_reset(request):
    otp = (request.data.get("otp") or "").strip()
    reset_token = request.data.get("reset_token") or ""
    email = (request.data.get("email") or "").strip().lower()
    new_password = request.data.get("new_password") or ""

    if not otp or len(new_password) < 6:
        return Response(
            {"error": "Valid 6-digit OTP and a new password (min 6 characters) are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    otp_record = None
    if reset_token:
        try:
            payload = signer.unsign_object(reset_token, max_age=OTP_EXPIRY_MINUTES * 60)
            if payload.get("purpose") == "forgot_password":
                otp_record = EmailOTP.objects.filter(
                    id=payload.get("otp_id"), purpose="forgot_password"
                ).first()
        except SignatureExpired:
            return Response({"error": "OTP expired. Please request a new OTP."}, status=status.HTTP_400_BAD_REQUEST)
        except BadSignature:
            return Response({"error": "Invalid reset session. Please try again."}, status=status.HTTP_400_BAD_REQUEST)
    elif email:
        otp_record = (
            EmailOTP.objects.filter(email__iexact=email, purpose="forgot_password")
            .order_by("-created_at")
            .first()
        )

    if not otp_record:
        return Response({"error": "Reset OTP session not found. Please request a new OTP."}, status=status.HTTP_400_BAD_REQUEST)

    if timezone.now() > otp_record.expires_at:
        otp_record.delete()
        return Response({"error": "OTP expired. Please request a new OTP."}, status=status.HTTP_400_BAD_REQUEST)

    if otp_record.attempts >= MAX_OTP_ATTEMPTS:
        otp_record.delete()
        return Response({"error": "Too many wrong attempts. Please request a new OTP."}, status=status.HTTP_400_BAD_REQUEST)

    if not check_password(otp, otp_record.otp_hash):
        otp_record.attempts += 1
        otp_record.save(update_fields=["attempts"])
        return Response({"error": "Incorrect OTP. Please check your Gmail."}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.filter(email__iexact=otp_record.email).first()
    if not user:
        otp_record.delete()
        return Response({"error": "User account not found."}, status=status.HTTP_404_NOT_FOUND)

    user.set_password(new_password)
    user.save(update_fields=["password"])
    otp_record.delete()

    return Response(
        {"message": "Password updated successfully! Please login with your new password."},
        status=status.HTTP_200_OK,
    )


# 6. CURRENT USER & LOGOUT
@api_view(["GET"])
@permission_classes([AllowAny])
def me(request):
    user = get_user_from_request(request)
    if not user:
        return Response({"user": None}, status=status.HTTP_200_OK)
    return Response({"user": serialize_user(user)}, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([AllowAny])
def logout_user(request):
    user = get_user_from_request(request)
    if user:
        try:
            if apps.is_installed("rest_framework.authtoken"):
                Token = apps.get_model("authtoken", "Token")
                Token.objects.filter(user=user).delete()
        except Exception:
            pass
    return Response({"message": "Logged out successfully."}, status=status.HTTP_200_OK)