# ISIWARA AURA
# TREATMENT LIFECYCLE – VERSION 1.0

## 1. Purpose

This document defines how a guest moves through the Isiwara Aura treatment process, from booking confirmation to final departure.

## 2. Treatment Lifecycle

### Stage 1 – CONFIRMED
- Guest booking is confirmed.
- Payment is recorded.
- Treatment room is reserved.
- Therapist is reserved.
- Changing room is reserved.

### Stage 2 – PREPARING
- Guest is assigned one of the two changing rooms.
- Default preparation time is 5 minutes.
- Operator may skip preparation time.
- Treatment room and therapist remain reserved.

### Stage 3 – IN_TREATMENT
- Operator confirms treatment commencement.
- Treatment room becomes Occupied.
- Therapist becomes Busy.
- Changing room becomes Available.
- Treatment timer starts.

### Stage 4 – TREATMENT_FINISHED
- Operator confirms treatment completion.
- Treatment room becomes Available.
- Therapist becomes Available.
- Guest proceeds to the steam process if required.

### Stage 5 – WAITING_STEAM
- Guest enters the steam queue.
- Guest may rest, drink herbal tea or socialize.
- System monitors steam facility availability.

### Stage 6 – IN_STEAM
- Guest is assigned to an available steam facility.
- Maximum standard session: 20 minutes.
- Steam capacity: 7 persons.
- Group privacy rules apply.
- Operator controls mixed-group exceptions.

### Stage 7 – COMPLETED
- Treatment and any applicable steam service are completed.
- Guest may remain in the guest area.

### Stage 8 – DEPARTED
- Operator confirms guest departure.
- Guest journey is closed.

## 3. Important Operational Rules

1. Room reservations do not expire automatically.
2. Receptionist may cancel a reservation with a recorded reason.
3. One therapist may handle only one active treatment.
4. Treatment room privacy takes priority over unused beds.
5. Same-group guests may share treatment rooms.
6. Mixed-group sharing requires operator authorization.
7. Therapist is released immediately after treatment completion.
8. Steam availability does not affect therapist availability.
9. Steam is included in all treatment packages by default.
10. Guest may decline the complimentary steam service.
11. Treatment completion and guest departure are separate events.

## 4. Timer Configuration

| Activity | Default Duration |
|---|---:|
| Preparation | 5 minutes |
| Herbal Steam | 20 minutes |

Durations should eventually be configurable through the Settings table.

## 5. System Development Notes

- All timestamps must be stored in UTC.
- Display times in Sri Lanka local time.
- Every state transition must be recorded.
- Only authorized staff may perform operational overrides.
- The system must prevent duplicate resource allocation.