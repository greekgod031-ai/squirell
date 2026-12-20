from django.urls import path
from . import views

urlpatterns = [
    path("phone-email/verify/", views.phone_email_verify, name="phone-email-verify"),
    path("phone-email/signup/", views.phone_email_signup, name="phone-email-signup"),
    path("send-otp/", views.send_otp, name="send-otp"),
    path("signup/send-otp/", views.send_otp, name="signup-send-otp"),
    path("verify-otp/", views.verify_otp, name="verify-otp"),
    path("signup/verify-otp/", views.verify_otp, name="signup-verify-otp"),
    path("login/", views.login_user, name="login"),
    path("logout/", views.logout_user, name="logout"),
    path("me/", views.me, name="me"),
    path("forgot-password/send-otp/", views.forgot_password_send_otp, name="forgot-password-send-otp"),
    path("forgot-password/reset/", views.forgot_password_reset, name="forgot-password-reset"),
]