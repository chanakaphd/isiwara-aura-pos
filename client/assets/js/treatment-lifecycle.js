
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
    }

};
