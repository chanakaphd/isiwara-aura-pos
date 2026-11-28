
/* =========================================
   ISIWARA AURA
   TREATMENT LIFECYCLE ENGINE - VERSION 1.0
   ========================================= */

const TreatmentLifecycle = {

    // Official guest journey statuses
    STATUS: {
        PENDING: "PENDING",
        CONFIRMED: "CONFIRMED",
        PREPARING: "PREPARING",
        IN_TREATMENT: "IN_TREATMENT",
        WAITING_STEAM: "WAITING_STEAM",
        IN_STEAM: "IN_STEAM",
        COMPLETED: "COMPLETED",
        DEPARTED: "DEPARTED"
    },

    // Permitted status transitions
    TRANSITIONS: {
        PENDING: ["CONFIRMED"],
        CONFIRMED: ["PREPARING", "IN_TREATMENT"],
        PREPARING: ["IN_TREATMENT"],
        IN_TREATMENT: ["WAITING_STEAM", "COMPLETED"],
        WAITING_STEAM: ["IN_STEAM"],
        IN_STEAM: ["COMPLETED"],
        COMPLETED: ["DEPARTED"],
        DEPARTED: []
    },

    // Check whether a status transition is permitted
        // Stores individual guest journey records
    journeys: {},
    canTransition(currentStatus, nextStatus) {

        const allowedStatuses = this.TRANSITIONS[currentStatus];

        if (!allowedStatuses) {
            return {
                success: false,
                message: "Invalid current status."
            };
        }

        if (!allowedStatuses.includes(nextStatus)) {
            return {
                success: false,
                message: `Cannot move from ${currentStatus} to ${nextStatus}.`
            };
        }

        return {
            success: true,
            message: "Status transition is permitted."
        };
    },

    // Process a valid status transition
    transition(currentStatus, nextStatus) {

        const validation = this.canTransition(
            currentStatus,
            nextStatus
        );

        if (!validation.success) {
            return validation;
        }

        return {
            success: true,
            previousStatus: currentStatus,
            currentStatus: nextStatus,
            changedAt: new Date().toISOString()
        };
    },

    // Create a new guest journey
    createJourney(bookingId, initialStatus = this.STATUS.CONFIRMED) {

        if (!bookingId) {
            return {
                success: false,
                message: "Booking ID is required."
            };
        }

        if (!Object.values(this.STATUS).includes(initialStatus)) {
            return {
                success: false,
                message: "Invalid initial status."
            };
        }

        if (this.journeys[bookingId]) {
            return {
                success: false,
                message: "Journey already exists for this booking."
            };
        }

        const timestamp = new Date().toISOString();

        const journey = {
            bookingId: bookingId,
            currentStatus: initialStatus,
            createdAt: timestamp,
            updatedAt: timestamp,

            history: [
                {
                    status: initialStatus,
                    timestamp: timestamp
                }
            ]
        };

        this.journeys[bookingId] = journey;

        return {
            success: true,
            message: "Guest journey created successfully.",
            journey: journey
        };
    },

    // Update a guest journey and record its history
    updateJourney(bookingId, nextStatus) {

        const journey = this.journeys[bookingId];

        if (!journey) {
            return {
                success: false,
                message: "Journey not found."
            };
        }

        const result = this.transition(
            journey.currentStatus,
            nextStatus
        );

        if (!result.success) {
            return result;
        }

        journey.currentStatus = nextStatus;
        journey.updatedAt = result.changedAt;

        journey.history.push({
            status: nextStatus,
            timestamp: result.changedAt
        });

        return {
            success: true,
            message: "Guest journey updated successfully.",
            journey: journey
        };
    },

    // Confirm treatment completion
    completeTreatment(bookingId, steamRequired = true) {

        const journey = this.journeys[bookingId];

        if (!journey) {
            return {
                success: false,
                message: "Journey not found."
            };
        }

        if (journey.currentStatus !== this.STATUS.IN_TREATMENT) {
            return {
                success: false,
                message: "Guest is not currently in treatment."
            };
        }

        const nextStatus = steamRequired
            ? this.STATUS.WAITING_STEAM
            : this.STATUS.COMPLETED;

        const result = this.updateJourney(
            bookingId,
            nextStatus
        );

        if (!result.success) {
            return result;
        }

        journey.treatmentFinishedAt = result.journey.updatedAt;

        return {
            success: true,
            message: "Treatment completion confirmed.",
            nextStatus: nextStatus,
            treatmentFinishedAt: journey.treatmentFinishedAt,
            resourcesToRelease: [
                "Treatment Room",
                "Therapist"
            ],
            journey: journey
        };
    },

};
