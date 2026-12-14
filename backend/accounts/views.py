import os
import random
import json
import urllib.request
from django.contrib.auth import get_user_model
from django.core.signing import TimestampSigner, BadSignature, SignatureExpired
from django.db import IntegrityError
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()
signer = TimestampSigner()


def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    access_token = str(refresh.access_token)
    return {
        "token": access_token,
        "access": access_token,
        "refresh": str(refresh),
    }


def send_brevo_otp(to_email, otp_code):
    api_key = os.environ.get("BREVO_API_KEY", "").strip()
    sender_email = os.environ.get("SENDER_EMAIL", "teamsquirell.in@gmail.com").strip()

    payload = {
        "sender": {"name": "Squirell", "email": sender_email},
        "to": [{"email": to_email}],
        "subject": f"{otp_code} is your Squirell verification code",
        "htmlContent": f"""
            <div style="font-family: Arial, sans-serif; padding: 20px;">
                <h2>Verify your Squirell account</h2>
                <p>Your 6-digit OTP is:</p>
                <h1 style="letter-spacing: 6px; color: #10b981;">{otp_code}</h1>
                <p>This code is valid for 10 minutes.</p>
            </div>
        """,
    }

    req = urllib.request.Request(
        "https://api.brevo.com/v3/smtp/email",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "accept": "application/json",
            "api-key": api_key,
            "content-type": "application/json",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as res:
        return res.status in (200, 201, 202)


@api_view(["POST"])
@permission_classes([AllowAny])
def send_otp(request):
    email = (request.data.get("email") or "").strip().lower()
    full_name = (request.data.get("full_name") or request.data.get("name") or "").strip()
    phone = (request.data.get("phone") or "").strip()
    password = (request.data.get("password") or "").strip()

    if not email:
        return Response({"error": "Gmail address is required."}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(email__iexact=email).exists():
        return Response(
            {"error": "This Gmail is already registered. Please Login."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    otp = str(random.randint(100000, 999999))
    otp_token = signer.sign(
        json.dumps({
            "otp": otp,
            "email": email,
            "full_name": full_name,
            "phone": phone,
            "password": password,
        })
    )

    try:
        send_brevo_otp(email, otp)
    except Exception as e:
        return Response(
            {"error": f"Failed to send OTP email: {str(e)}"},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    return Response(
        {
            "success": True,
            "otp_token": otp_token,
            "message": "OTP sent to your Gmail.",
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def verify_otp(request):
    otp = str(request.data.get("otp") or "").strip()
    otp_token = request.data.get("otp_token") or ""

    if not otp or not otp_token:
        return Response(
            {"error": "OTP and verification session are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        raw_data = signer.unsign(otp_token, max_age=600)
        payload = json.loads(raw_data)
    except SignatureExpired:
        return Response(
            {"error": "OTP expired. Please click Resend OTP."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    except (BadSignature, ValueError):
        return Response(
            {"error": "Invalid verification session. Please try again."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if payload.get("otp") != otp:
        return Response(
            {"error": "Incorrect OTP. Please check your Gmail and try again."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    email = payload.get("email", "").strip().lower()
    full_name = payload.get("full_name") or email.split("@")[0]
    phone = payload.get("phone") or ""
    password = payload.get("password") or ""

    user_fields = {f.name for f in User._meta.get_fields()}
    user = User.objects.filter(email__iexact=email).first()

    if not user:
        create_kwargs = {"email": email}
        if "username" in user_fields:
            create_kwargs["username"] = email
        if "full_name" in user_fields:
            create_kwargs["full_name"] = full_name
        elif "first_name" in user_fields:
            create_kwargs["first_name"] = full_name
        if "phone" in user_fields and phone:
            create_kwargs["phone"] = phone
        user = User(**create_kwargs)
    else:
        if "full_name" in user_fields:
            user.full_name = full_name
        elif "first_name" in user_fields:
            user.first_name = full_name
        if "phone" in user_fields and phone:
            user.phone = phone

    user.set_password(password)

    try:
        user.save()
    except IntegrityError:
        return Response(
            {"error": "This phone number or Gmail is already registered."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    tokens = get_tokens_for_user(user)
    return Response(
        {
            "success": True,
            "message": "Login successful!",
            **tokens,
            "user": {
                "id": user.id,
                "full_name": full_name,
                "name": full_name,
                "email": user.email,
                "phone": phone,
            },
        },
        status=status.HTTP_200_OK,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def login_user(request):
    email = (request.data.get("email") or "").strip().lower()
    password = (request.data.get("password") or "").strip()

    user_fields = {f.name for f in User._meta.get_fields()}
    user = User.objects.filter(email__iexact=email).first()
    if not user and "username" in user_fields:
        user = User.objects.filter(username__iexact=email).first()

    if not user or not user.check_password(password):
        return Response(
            {"error": "Invalid Gmail address or password."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    display_name = (
        getattr(user, "full_name", "")
        or getattr(user, "first_name", "")
        or email.split("@")[0]
    )
    tokens = get_tokens_for_user(user)

    return Response(
        {
            "success": True,
            "message": "Login successful!",
            **tokens,
            "user": {
                "id": user.id,
                "full_name": display_name,
                "name": display_name,
                "email": user.email,
                "phone": getattr(user, "phone", ""),
            },
        },
        status=status.HTTP_200_OK,
    )