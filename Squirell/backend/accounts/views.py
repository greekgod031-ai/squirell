import json
import os
import re
import secrets
import urllib.error
import urllib.request
from datetime import timedelta

from django.contrib.auth import authenticate
from django.contrib.auth.hashers import check_password, make_password
from django.contrib.auth.models import User
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import EmailOTP, UserProfile


def serialize_user(user):
    profile, _ = UserProfile.objects.get_or_create(user=user)
    return {
        'id': user.id,
        'name': user.first_name or user.username,
        'email': user.email,
        'phone': profile.phone,
        'is_email_verified': profile.is_email_verified,
    }


def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    }


def send_otp_via_brevo(to_email, to_name, otp_code, purpose):
    api_key = os.environ.get('BREVO_API_KEY', '').strip()
    sender_email = os.environ.get('SENDER_EMAIL', '').strip()

    if not api_key or not sender_email:
        raise RuntimeError(
            'Email service not configured: add BREVO_API_KEY and SENDER_EMAIL in Render Environment Variables.'
        )

    action_text = 'verify your Gmail and create your Squirrel account' if purpose == 'signup' else 'login to Squirrel'
    payload = {
        'sender': {'name': 'Squirrel', 'email': sender_email},
        'to': [{'email': to_email, 'name': to_name or to_email}],
        'subject': f'{otp_code} is your Squirrel verification code',
        'htmlContent': f"""
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 14px;">
          <h2 style="color: #0f172a; margin-bottom: 8px;">Squirrel Verification Code</h2>
          <p style="color: #475569; font-size: 14px;">Use the 6-digit OTP below to {action_text}:</p>
          <div style="margin: 20px 0; padding: 14px; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px; text-align: center;">
            <span style="font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #065f46;">{otp_code}</span>
          </div>
          <p style="color: #64748b; font-size: 12px;">This code expires in 5 minutes. If you did not request this, ignore this email.</p>
        </div>
        """,
    }

    req = urllib.request.Request(
        'https://api.brevo.com/v3/smtp/email',
        data=json.dumps(payload).encode('utf-8'),
        headers={
            'accept': 'application/json',
            'api-key': api_key,
            'content-type': 'application/json',
        },
        method='POST',
    )

    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            if resp.status not in (200, 201, 202):
                raise RuntimeError('Failed to send OTP email.')
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode('utf-8', errors='ignore')
        raise RuntimeError(f'Email provider error ({exc.code}): {err_body}')


@api_view(['POST'])
@permission_classes([AllowAny])
def send_otp_view(request):
    purpose = (request.data.get('purpose') or 'signup').strip().lower()
    email = (request.data.get('email') or '').strip().lower()
    name = (request.data.get('name') or '').strip()
    phone = (request.data.get('phone') or '').strip()

    if purpose not in ('signup', 'login'):
        return Response({'detail': 'Invalid OTP purpose.'}, status=status.HTTP_400_BAD_REQUEST)

    if not email or '@' not in email or '.' not in email.split('@')[-1]:
        return Response({'detail': 'Please enter a valid Gmail address.'}, status=status.HTTP_400_BAD_REQUEST)

    existing_user = User.objects.filter(email=email).first()

    if purpose == 'signup':
        if existing_user:
            return Response(
                {'detail': 'An account with this email already exists. Please login instead.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not name:
            return Response(
                {'detail': 'Full name is required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        phone_digits = re.sub(r'\D', '', phone)
        if len(phone_digits) < 10:
            return Response(
                {'detail': 'Please enter a valid 10-digit phone number.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
    else:
        if not existing_user:
            return Response(
                {'detail': 'No account found with this email. Please Sign Up first.'},
                status=status.HTTP_404_NOT_FOUND,
            )
        name = existing_user.first_name or email

    otp_code = f'{secrets.randbelow(900000) + 100000}'

    EmailOTP.objects.filter(email=email, purpose=purpose).delete()
    otp_record = EmailOTP.objects.create(
        email=email,
        otp_hash=make_password(otp_code),
        purpose=purpose,
        name=name,
        phone=phone,
        expires_at=timezone.now() + timedelta(minutes=5),
    )

    try:
        send_otp_via_brevo(email, name, otp_code, purpose)
    except Exception as exc:
        otp_record.delete()
        return Response({'detail': str(exc)}, status=status.HTTP_502_BAD_GATEWAY)

    return Response({'detail': f'6-digit OTP sent to {email}. Check Inbox or Spam folder.'})


@api_view(['POST'])
@permission_classes([AllowAny])
def verify_otp_view(request):
    purpose = (request.data.get('purpose') or 'signup').strip().lower()
    email = (request.data.get('email') or '').strip().lower()
    otp = (request.data.get('otp') or '').strip()
    password = request.data.get('password') or ''

    if not email or not otp:
        return Response({'detail': 'Email and 6-digit OTP are required.'}, status=status.HTTP_400_BAD_REQUEST)

    if purpose == 'signup' and len(password) < 6:
        return Response(
            {'detail': 'Please set a password of at least 6 characters.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    otp_record = EmailOTP.objects.filter(email=email, purpose=purpose).order_by('-created_at').first()
    if not otp_record:
        return Response(
            {'detail': 'No active OTP found. Please request a new OTP.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if timezone.now() > otp_record.expires_at:
        otp_record.delete()
        return Response(
            {'detail': 'OTP has expired. Please request a new OTP.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if otp_record.attempts >= 5:
        otp_record.delete()
        return Response(
            {'detail': 'Too many invalid attempts. Please request a new OTP.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not check_password(otp, otp_record.otp_hash):
        otp_record.attempts += 1
        otp_record.save(update_fields=['attempts'])
        return Response(
            {'detail': 'Invalid OTP. Please check your Gmail and try again.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if purpose == 'signup':
        if User.objects.filter(email=email).exists():
            otp_record.delete()
            return Response({'detail': 'Account already exists. Please login.'}, status=status.HTTP_400_BAD_REQUEST)

        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=otp_record.name,
        )
        UserProfile.objects.create(
            user=user,
            phone=otp_record.phone,
            is_email_verified=True,
        )
        resp_status = status.HTTP_201_CREATED
    else:
        user = User.objects.filter(email=email).first()
        if not user:
            otp_record.delete()
            return Response({'detail': 'Account not found.'}, status=status.HTTP_404_NOT_FOUND)
        profile, _ = UserProfile.objects.get_or_create(user=user)
        if not profile.is_email_verified:
            profile.is_email_verified = True
            profile.save(update_fields=['is_email_verified'])
        resp_status = status.HTTP_200_OK

    otp_record.delete()

    return Response(
        {
            'user': serialize_user(user),
            **get_tokens_for_user(user),
        },
        status=resp_status,
    )


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    email = (request.data.get('email') or '').strip().lower()
    password = request.data.get('password') or ''

    if not email or not password:
        return Response(
            {'detail': 'Email and password are required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = authenticate(username=email, password=password)
    if not user:
        return Response(
            {'detail': 'Invalid email or password.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    return Response(
        {
            'user': serialize_user(user),
            **get_tokens_for_user(user),
        }
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me_view(request):
    return Response({'user': serialize_user(request.user)})