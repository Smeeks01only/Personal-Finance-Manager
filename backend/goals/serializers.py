from rest_framework import serializers
from .models import SavingsGoal, GoalContribution

class GoalContributionSerializer(serializers.ModelSerializer):
    class Meta:
        model = GoalContribution
        fields = '__all__'

class SavingsGoalSerializer(serializers.ModelSerializer):
    contributions = GoalContributionSerializer(many=True, read_only=True)

    class Meta:
        model = SavingsGoal
        fields = '__all__'
        read_only_fields = ('user',)
