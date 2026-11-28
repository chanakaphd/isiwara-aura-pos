
/* =========================================
   ISIWARA AURA
   STEAM MANAGEMENT ENGINE - VERSION 1.0
   ========================================= */

const SteamEngine = {

    // Steam facility configuration
    SETTINGS: {
        CAPACITY_PER_FACILITY: 7,
        SESSION_DURATION_MINUTES: 20
    },

    // Individual steam facility records
    facilities: {

        ALPHA: {
            id: "ALPHA",
            name: "Steam Alpha",
            status: "AVAILABLE",
            groupId: null,
            guests: [],
            startedAt: null,
            endsAt: null
        },

        BETA: {
            id: "BETA",
            name: "Steam Beta",
            status: "AVAILABLE",
            groupId: null,
            guests: [],
            startedAt: null,
            endsAt: null
        }

    },

    
    // Waiting groups
    queue: [],

    // Check whether a facility is available
    isFacilityAvailable(facilityId) {

        const facility = this.facilities[facilityId];

        if (!facility) {
            return false;
        }

        return facility.status === "AVAILABLE";
    },

    // Allocate one group to one steam facility
    allocateGroup(groupId, guestIds, preferredFacility = null) {

        if (!groupId || !Array.isArray(guestIds) || guestIds.length === 0) {
            return {
                success: false,
                message: "Group ID and guest list are required."
            };
        }

        if (guestIds.length > this.SETTINGS.CAPACITY_PER_FACILITY) {
            return {
                success: false,
                message: "A group cannot exceed 7 guests."
            };
        }

        if (new Set(guestIds).size !== guestIds.length) {
            return {
                success: false,
                message: "Duplicate guest IDs are not allowed."
            };
        }

        // Prevent the same group occupying two facilities
        const existingFacility = Object.values(this.facilities)
            .find(facility =>
                facility.groupId === groupId &&
                facility.status !== "AVAILABLE"
            );

        if (existingFacility) {
            return {
                success: false,
                message: "This group already has a steam facility."
            };
        }

        // Select an available facility
        let facility = null;

        if (
            preferredFacility &&
            this.isFacilityAvailable(preferredFacility)
        ) {
            facility = this.facilities[preferredFacility];
        } else {
            facility = Object.values(this.facilities)
                .find(item => item.status === "AVAILABLE");
        }

        // If no facility is available, add group to queue
        if (!facility) {

            const alreadyQueued = this.queue.some(
                item => item.groupId === groupId
            );

            if (alreadyQueued) {
                return {
                    success: false,
                    message: "This group is already waiting in the queue."
                };
            }

            const queueEntry = {
                groupId: groupId,
                guestIds: [...guestIds],
                queuedAt: new Date().toISOString()
            };

            this.queue.push(queueEntry);

            return {
                success: true,
                status: "WAITING",
                message: "No facility available. Group added to queue.",
                queueEntry: queueEntry
            };
        }

        // Start the steam session
        const startedAt = new Date();
        const endsAt = new Date(
            startedAt.getTime() +
            this.SETTINGS.SESSION_DURATION_MINUTES * 60000
        );

        facility.status = "IN_USE";
        facility.groupId = groupId;
        facility.guests = [...guestIds];
        facility.startedAt = startedAt.toISOString();
        facility.endsAt = endsAt.toISOString();

        return {
            success: true,
            status: "IN_STEAM",
            message: "Group allocated successfully.",
            facility: facility
        };
    }


};
