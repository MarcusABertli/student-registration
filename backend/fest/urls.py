from django.urls import path

from . import views

urlpatterns = [
    path("events/", views.event_list, name="event-list"),
    path("events/day/<int:day>/", views.event_list_by_day, name="event-list-by-day"),
    path("events/<int:pk>/", views.event_detail, name="event-detail"),
    path("registrations/", views.create_registration, name="registration-create"),
    path("tickets/<str:ticket_id>/", views.ticket_detail, name="ticket-detail"),
    path("tickets/<str:ticket_id>/pdf/", views.ticket_pdf_download, name="ticket-pdf"),
]
