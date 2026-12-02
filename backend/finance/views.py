from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.decorators import action
from django.db.models import Sum
from django.utils import timezone
from .models import Category, Transaction, Budget
from .serializers import CategorySerializer, TransactionSerializer, BudgetSerializer
from datetime import datetime

class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Users can see their own categories + global ones (user is null)
        return Category.objects.filter(user=self.request.user) | Category.objects.filter(user__isnull=True)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class TransactionViewSet(viewsets.ModelViewSet):
    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Transaction.objects.filter(user=self.request.user).order_by('-date')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['get'])
    def summary(self, request):
        transactions = self.get_queryset()
        
        # All-time accrued totals
        all_expenses = transactions.filter(category__is_expense=True).aggregate(Sum('amount'))['amount__sum'] or 0
        all_income = transactions.filter(category__is_expense=False).aggregate(Sum('amount'))['amount__sum'] or 0
        
        # Month calculations
        today = timezone.now().date()
        current_month = today.month
        current_year = today.year
        
        if current_month == 1:
            prev_month = 12
            prev_year = current_year - 1
        else:
            prev_month = current_month - 1
            prev_year = current_year
            
        current_month_txns = transactions.filter(date__year=current_year, date__month=current_month)
        monthly_expenses = current_month_txns.filter(category__is_expense=True).aggregate(Sum('amount'))['amount__sum'] or 0
        monthly_income = current_month_txns.filter(category__is_expense=False).aggregate(Sum('amount'))['amount__sum'] or 0
        
        prev_month_txns = transactions.filter(date__year=prev_year, date__month=prev_month)
        prev_monthly_expenses = prev_month_txns.filter(category__is_expense=True).aggregate(Sum('amount'))['amount__sum'] or 0
        prev_monthly_income = prev_month_txns.filter(category__is_expense=False).aggregate(Sum('amount'))['amount__sum'] or 0
        
        def calc_change(current, prev):
            if prev == 0:
                return 100.0 if current > 0 else 0.0
            return ((float(current) - float(prev)) / float(prev)) * 100

        income_change = calc_change(monthly_income, prev_monthly_income)
        expense_change = calc_change(monthly_expenses, prev_monthly_expenses)

        return Response({
            'total_expenses': all_expenses,
            'total_income': all_income,
            'balance': all_income - all_expenses,
            'monthly_income': monthly_income,
            'monthly_expenses': monthly_expenses,
            'income_change': round(income_change, 1),
            'expense_change': round(expense_change, 1)
        })

    @action(detail=False, methods=['get'])
    def analytics(self, request):
        transactions = self.get_queryset()
        
        # All-time totals
        all_income = transactions.filter(category__is_expense=False).aggregate(Sum('amount'))['amount__sum'] or 0
        all_expenses = transactions.filter(category__is_expense=True).aggregate(Sum('amount'))['amount__sum'] or 0
        
        today = timezone.now().date()
        cur_month = today.month
        cur_year = today.year
        
        # Helper to get prev month/year
        def prev(m, y):
            if m == 1:
                return 12, y - 1
            return m - 1, y
        
        # Current month
        cur_txns = transactions.filter(date__year=cur_year, date__month=cur_month)
        cur_income = cur_txns.filter(category__is_expense=False).aggregate(Sum('amount'))['amount__sum'] or 0
        cur_expenses = cur_txns.filter(category__is_expense=True).aggregate(Sum('amount'))['amount__sum'] or 0
        
        # Previous month
        pm, py = prev(cur_month, cur_year)
        prev_txns = transactions.filter(date__year=py, date__month=pm)
        prev_income = prev_txns.filter(category__is_expense=False).aggregate(Sum('amount'))['amount__sum'] or 0
        prev_expenses = prev_txns.filter(category__is_expense=True).aggregate(Sum('amount'))['amount__sum'] or 0
        
        def calc_change(current, previous):
            if previous == 0:
                return 100.0 if current > 0 else 0.0
            return round(((float(current) - float(previous)) / float(previous)) * 100, 1)
        
        # 6-month history
        month_labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
        monthly_history = []
        m, y = cur_month, cur_year
        for _ in range(6):
            mtxns = transactions.filter(date__year=y, date__month=m)
            mi = mtxns.filter(category__is_expense=False).aggregate(Sum('amount'))['amount__sum'] or 0
            me = mtxns.filter(category__is_expense=True).aggregate(Sum('amount'))['amount__sum'] or 0
            monthly_history.append({
                'month': m,
                'year': y,
                'label': month_labels[m - 1],
                'income': float(mi),
                'expense': float(me),
            })
            m, y = prev(m, y)
        monthly_history.reverse()
        
        # Top expense categories this month
        from django.db.models import F
        top_cats = (
            cur_txns
            .filter(category__is_expense=True)
            .values(name=F('category__name'))
            .annotate(total=Sum('amount'))
            .order_by('-total')[:5]
        )
        
        # Top income categories this month
        top_income_cats = (
            cur_txns
            .filter(category__is_expense=False)
            .values(name=F('category__name'))
            .annotate(total=Sum('amount'))
            .order_by('-total')[:5]
        )
        
        return Response({
            'all_time_income': float(all_income),
            'all_time_expenses': float(all_expenses),
            'all_time_net': float(all_income - all_expenses),
            'current_month': {
                'label': month_labels[cur_month - 1] + ' ' + str(cur_year),
                'income': float(cur_income),
                'expenses': float(cur_expenses),
                'net': float(cur_income - cur_expenses),
            },
            'previous_month': {
                'label': month_labels[pm - 1] + ' ' + str(py),
                'income': float(prev_income),
                'expenses': float(prev_expenses),
                'net': float(prev_income - prev_expenses),
            },
            'income_change': calc_change(cur_income, prev_income),
            'expense_change': calc_change(cur_expenses, prev_expenses),
            'net_change': calc_change(cur_income - cur_expenses, prev_income - prev_expenses),
            'monthly_history': monthly_history,
            'top_categories': list(top_cats),
            'top_income_categories': list(top_income_cats),
        })

class BudgetViewSet(viewsets.ModelViewSet):
    serializer_class = BudgetSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Budget.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
