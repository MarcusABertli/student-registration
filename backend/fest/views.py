from django.db import IntegrityError, transaction
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .email_service import send_ticket_confirmation_email
from .models import Event, Registration
from .serializers import EventSerializer, RegistrationCreateSerializer, TicketSerializer
from .utils import attach_qr_code, generate_ticket_pdf, generate_unique_ticket_id


@api_view(["GET"])
def event_list(request):
    """Retrieve all events, optionally filtered by day, category, or program_group."""
    queryset = Event.objects.all()
    day = request.query_params.get("day")
    category = request.query_params.get("category")
    program_group = request.query_params.get("program_group")

    if day in ("0", "1", "2"):
        queryset = queryset.filter(day=int(day))
    if category:
        queryset = queryset.filter(category__iexact=category.strip())
    if program_group:
        queryset = queryset.filter(program_group__iexact=program_group.strip())

    serializer = EventSerializer(queryset, many=True, context={"request": request})
    return Response(serializer.data)


@api_view(["GET"])
def event_list_by_day(request, day: int):
    """Retrieve events for Day 1 or Day 2."""
    if day not in (1, 2):
        return Response(
            {"detail": "Invalid day. Only Day 1 and Day 2 are scheduled."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    events = Event.objects.filter(day=day)
    serializer = EventSerializer(events, many=True, context={"request": request})
    return Response(serializer.data)


@api_view(["GET"])
def event_detail(request, pk: int):
    """Retrieve single event details."""
    event = get_object_or_404(Event, pk=pk)
    serializer = EventSerializer(event, context={"request": request})
    return Response(serializer.data)


@api_view(["POST"])
def create_registration(request):
    """Validate and register a participant for an event, generate QR & PDF, and email the pass."""
    serializer = RegistrationCreateSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    data = serializer.validated_data
    event = data["event"]

    try:
        with transaction.atomic():
            ticket_id = generate_unique_ticket_id(event.id)
            registration = Registration(
                full_name=data["full_name"],
                department=data["department"],
                email=data["email"],
                event=event,
                ticket_id=ticket_id,
                registration_status=Registration.STATUS_CONFIRMED,
            )
            attach_qr_code(registration)
            registration.save()
    except IntegrityError:
        return Response(
            {
                "non_field_errors": [
                    f"{data['email']} is already registered for {event.event_name}."
                ]
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    pdf_bytes = generate_ticket_pdf(registration)
    email_sent, email_mode, email_message = send_ticket_confirmation_email(registration, pdf_bytes)

    ticket_data = TicketSerializer(registration, context={"request": request}).data
    return Response(
        {
            "message": "Registration confirmed! Your digital event pass is ready.",
            "email_sent": email_sent,
            "email_mode": email_mode,
            "email_message": email_message,
            "ticket": ticket_data,
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(["GET"])
def ticket_detail(request, ticket_id: str):
    """Retrieve a registration ticket by its unique ticket ID."""
    registration = get_object_or_404(
        Registration.objects.select_related("event"),
        ticket_id__iexact=ticket_id.strip(),
    )
    serializer = TicketSerializer(registration, context={"request": request})
    return Response(serializer.data)


@api_view(["GET"])
def ticket_pdf_download(request, ticket_id: str):
    """Generate and stream the downloadable PDF pass for a ticket."""
    registration = get_object_or_404(
        Registration.objects.select_related("event"),
        ticket_id__iexact=ticket_id.strip(),
    )
    pdf_bytes = generate_ticket_pdf(registration)
    response = HttpResponse(pdf_bytes, content_type="application/pdf")
    response["Content-Disposition"] = f'attachment; filename="VIBRANZE27-{registration.ticket_id}.pdf"'
    return response
