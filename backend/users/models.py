from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    # Add custom fields here if needed in the future
    pass

    def __str__(self):
        return self.username
