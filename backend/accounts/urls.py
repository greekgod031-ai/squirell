from django.urls import path
from .views import send_otp, verify_otp, login_user

urlpatterns = [
    path("send-otp/", send_otp, name="send-otp"),
    path("verify-otp/", verify_otp, name="verify-otp"),
    path("login/", login_user, name="login"),
]