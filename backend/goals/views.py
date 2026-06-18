from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import SavingsGoal, GoalContribution
from .serializers import SavingsGoalSerializer, GoalContributionSerializer

class SavingsGoalViewSet(viewsets.ModelViewSet):
    serializer_class = SavingsGoalSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return SavingsGoal.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class GoalContributionViewSet(viewsets.ModelViewSet):
    serializer_class = GoalContributionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return GoalContribution.objects.filter(goal__user=self.request.user)

    def perform_create(self, serializer):
        contribution = serializer.save()
        # Update goal current amount
        goal = contribution.goal
        goal.current_amount += contribution.amount
        goal.save()
