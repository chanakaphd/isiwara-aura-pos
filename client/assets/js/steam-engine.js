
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
    },


    // Release a steam facility after operator confirmation
    releaseFacility(facilityId) {

        const facility = this.facilities[facilityId];

        if (!facility) {
            return {
                success: false,
                message: "Invalid steam facility."
            };
        }

        if (facility.status !== "IN_USE") {
            return {
                success: false,
                message: "Facility is not currently in use."
            };
        }

        const completedGroup = {
            groupId: facility.groupId,
            guestIds: [...facility.guests]
        };

        // Clear the facility
        facility.status = "AVAILABLE";
        facility.groupId = null;
        facility.guests = [];
        facility.startedAt = null;
        facility.endsAt = null;

        return {
            success: true,
            message: "Steam facility released successfully.",
            facilityId: facilityId,
            completedGroup: completedGroup
        };
    },

    // Confirm completion of a steam session
    completeSteam(facilityId) {

        const facility = this.facilities[facilityId];

        if (!facility || facility.status !== "IN_USE") {
            return {
                success: false,
                message: "No active steam session found."
            };
        }

        const result = this.releaseFacility(facilityId);

        if (!result.success) {
            return result;
        }

        // Process the waiting queue
        const queueResult = this.processQueue();

        return {
            success: true,
            message: "Steam completion confirmed by operator.",
            completedGroup: result.completedGroup,
            releasedFacility: facilityId,
            queueResult: queueResult
        };
    },

    // Allocate available facilities to waiting groups
    processQueue() {

        const allocations = [];

        for (const facilityId of ["ALPHA", "BETA"]) {

            if (this.queue.length === 0) {
                break;
            }

            if (!this.isFacilityAvailable(facilityId)) {
                continue;
            }

            const nextGroup = this.queue.shift();

            const result = this.allocateGroup(
                nextGroup.groupId,
                nextGroup.guestIds,
                facilityId
            );

            if (result.success) {
                allocations.push(result);
            } else {
                // Restore the group to the front of the queue
                this.queue.unshift(nextGroup);
                break;
            }
        }

        return {
            success: true,
            allocations: allocations,
            waitingGroups: this.queue.length
        };
    },

    // Get remaining steam session time
    getTimerInfo(facilityId) {

        const facility = this.facilities[facilityId];

        if (!facility) {
            return {
                success: false,
                message: "Invalid steam facility."
            };
        }

        if (facility.status !== "IN_USE" || !facility.endsAt) {
            return {
                success: false,
                message: "No active steam session."
            };
        }

        const remainingMilliseconds =
            new Date(facility.endsAt).getTime() - Date.now();

        const remainingSeconds = Math.max(
            0,
            Math.ceil(remainingMilliseconds / 1000)
        );

        const minutes = Math.floor(remainingSeconds / 60);
        const seconds = remainingSeconds % 60;

        return {
            success: true,
            facility: facility.name,
            remainingSeconds: remainingSeconds,
            displayTime:
                String(minutes).padStart(2, "0") + ":" +
                String(seconds).padStart(2, "0"),
            status: remainingSeconds > 0
                ? "RUNNING"
                : "AWAITING_OPERATOR_CONFIRMATION"
        };
    },

    // Check both steam facilities for completed timers
    checkTimers() {

        const alerts = [];

        for (const facilityId of ["ALPHA", "BETA"]) {

            const result = this.getTimerInfo(facilityId);

            if (
                result.success &&
                result.status === "AWAITING_OPERATOR_CONFIRMATION"
            ) {
                alerts.push({
                    facilityId: facilityId,
                    facilityName: result.facility,
                    message: "Steam session finished. Operator confirmation required."
                });
            }
        }

        return alerts;
    },

};
