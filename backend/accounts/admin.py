from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import User
from .models import EmailOTP, UserProfile


class UserProfileInline(admin.StackedInline):
    model = UserProfile
    can_delete = False
    verbose_name_plural = "Profile (+91 Phone & Verification)"


class CustomUserAdmin(BaseUserAdmin):
    inlines = (UserProfileInline,)
    list_display = (
        "email",
        "first_name",
        "get_phone",
        "get_phone_verified",
        "get_verified",
        "last_login",
        "date_joined",
        "is_staff",
    )
    list_filter = (
        "is_staff",
        "is_superuser",
        "profile__is_phone_verified",
        "profile__is_email_verified",
        "last_login",
    )
    search_fields = ("email", "first_name", "username", "profile__phone")
    ordering = ("-last_login", "-date_joined")

    @admin.display(description="Mobile (+91)")
    def get_phone(self, obj):
        return obj.profile.phone if hasattr(obj, "profile") and obj.profile.phone else "-"

    @admin.display(description="Phone Verified", boolean=True)
    def get_phone_verified(self, obj):
        return obj.profile.is_phone_verified if hasattr(obj, "profile") else False

    @admin.display(description="Email Verified", boolean=True)
    def get_verified(self, obj):
        return obj.profile.is_email_verified if hasattr(obj, "profile") else False


admin.site.unregister(User)
admin.site.register(User, CustomUserAdmin)


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "phone", "is_phone_verified", "is_email_verified")
    list_filter = ("is_phone_verified", "is_email_verified")
    search_fields = ("user__email", "user__first_name", "phone")


@admin.register(EmailOTP)
class EmailOTPAdmin(admin.ModelAdmin):
    list_display = ("email", "purpose", "phone", "attempts", "created_at", "expires_at")
    list_filter = ("purpose",)
    search_fields = ("email", "phone")