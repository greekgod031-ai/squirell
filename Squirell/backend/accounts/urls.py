from django.urls import path
from .views import login_view, me_view, send_otp_view, verify_otp_view

urlpatterns = [
    path('send-otp/', send_otp_view, name='auth-send-otp'),
    path('verify-otp/', verify_otp_view, name='auth-verify-otp'),
    path('login/', login_view, name='auth-login'),
    path('me/', me_view, name='auth-me'),
]