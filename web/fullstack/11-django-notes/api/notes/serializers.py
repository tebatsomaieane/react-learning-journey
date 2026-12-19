from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Note, NoteActivity

User = get_user_model()


class OwnerSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username"]


class NoteActivitySerializer(serializers.ModelSerializer):
    actor = OwnerSerializer(read_only=True)

    class Meta:
        model = NoteActivity
        fields = ["id", "action", "actor", "created_at"]


class NoteSerializer(serializers.ModelSerializer):
    owner = OwnerSerializer(read_only=True)
    activities = NoteActivitySerializer(many=True, read_only=True)

    class Meta:
        model = Note
        fields = [
            "id",
            "title",
            "body",
            "status",
            "priority",
            "due_date",
            "owner",
            "activities",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "owner", "activities", "created_at", "updated_at"]

    def validate_title(self, value):
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError("Title must be at least 3 characters.")
        return cleaned


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["id", "username", "email", "password"]

    def validate_username(self, value):
        cleaned = value.strip()
        if User.objects.filter(username__iexact=cleaned).exists():
            raise serializers.ValidationError("This username is already taken.")
        return cleaned

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email", ""),
            password=validated_data["password"],
        )
