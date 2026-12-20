import re
from django.db import models
from django.db.models.signals import pre_save
from django.dispatch import receiver
from django.core.exceptions import ValidationError
from django.contrib.auth.models import User


def normalize_indian_phone(raw_phone):
    if not raw_phone:
        return None
    digits = re.sub(r"\D", "", str(raw_phone))
    if digits.startswith("91") and len(digits) == 12:
        digits = digits[2:]
    if len(digits) == 10:
        return f"+91{digits}"
    return raw_phone.strip() or None


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    phone = models.CharField(max_length=15, unique=True, null=True, blank=True)
    is_email_verified = models.BooleanField(default=False)
    is_phone_verified = models.BooleanField(default=False)

    def save(self, *args, **kwargs):
        self.phone = normalize_indian_phone(self.phone)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.user.email or self.user.username} ({self.phone or 'No phone'})"


class EmailOTP(models.Model):
    PURPOSE_CHOICES = (
        ('signup', 'Signup'),
        ('login', 'Login'),
        ('forgot_password', 'Forgot Password'),
    )
    email = models.EmailField(db_index=True)
    otp_hash = models.CharField(max_length=255)
    purpose = models.CharField(max_length=20, choices=PURPOSE_CHOICES)
    name = models.CharField(max_length=150, blank=True, default='')
    phone = models.CharField(max_length=15, blank=True, default='')
    password_hash = models.CharField(max_length=255, blank=True, default='')
    attempts = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()

    def save(self, *args, **kwargs):
        if self.email:
            self.email = self.email.strip().lower()
        if self.phone:
            normalized = normalize_indian_phone(self.phone)
            self.phone = normalized or ''
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.email} ({self.purpose})"


@receiver(pre_save, sender=User)
def enforce_unique_user_email(sender, instance, **kwargs):
    if instance.email:
        instance.email = instance.email.strip().lower()
        qs = User.objects.filter(email__iexact=instance.email)
        if instance.pk:
            qs = qs.exclude(pk=instance.pk)
        if qs.exists():
            raise ValidationError("An account with this Gmail address already exists.")