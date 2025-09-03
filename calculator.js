// Distance Calculator Module
class DistanceCalculator {
    constructor() {
        this.TOTAL_DISTANCE = 250; // km
        this.START_DATE = new Date('2025-09-01');
        this.END_DATE = new Date('2025-11-26');
        this.TOTAL_DAYS = this.calculateTotalDays();
        this.TOTAL_WEEKS = Math.ceil(this.TOTAL_DAYS / 7);
    }

    calculateTotalDays() {
        const diffTime = this.END_DATE - this.START_DATE;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end dates
    }

    calculateDistancePerRun(runsPerWeek) {
        const totalRuns = runsPerWeek * this.TOTAL_WEEKS;
        return this.TOTAL_DISTANCE / totalRuns;
    }

    calculateWeeklyDistance(runsPerWeek) {
        return this.calculateDistancePerRun(runsPerWeek) * runsPerWeek;
    }

    getRemainingDays() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (today < this.START_DATE) {
            return this.TOTAL_DAYS;
        }
        
        if (today > this.END_DATE) {
            return 0;
        }
        
        const diffTime = this.END_DATE - today;
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }

    calculateDailyTargetForRemainingDays(currentProgress) {
        const remainingDistance = this.TOTAL_DISTANCE - currentProgress;
        const remainingDays = this.getRemainingDays();
        
        if (remainingDays <= 0) {
            return 0;
        }
        
        return remainingDistance / remainingDays;
    }

    getProgressPercentage(currentProgress) {
        return (currentProgress / this.TOTAL_DISTANCE) * 100;
    }

    formatDistance(distance) {
        return distance.toFixed(1);
    }

    // Recovery Plan Calculator
    calculateRecoveryPlan(currentProgress, recoveryRuns, runsPerWeek) {
        const IDEAL_DISTANCE_PER_RUN = 4; // km - This is always the target
        const remainingDays = this.getRemainingDays();
        const remainingDistance = this.TOTAL_DISTANCE - currentProgress;
        const currentPlanDistancePerRun = this.calculateDistancePerRun(runsPerWeek);
        
        if (remainingDays <= 0) {
            return {
                isComplete: true,
                message: "Challenge period has ended!"
            };
        }
        
        if (remainingDistance <= 0) {
            return {
                isComplete: true,
                message: "Congratulations! You've already completed the 250km challenge!"
            };
        }
        
        // Determine if behind schedule based on training plan requiring >4km per run
        const isBehindSchedule = currentPlanDistancePerRun > IDEAL_DISTANCE_PER_RUN;
        
        if (!isBehindSchedule) {
            return {
                isComplete: false,
                isBehindSchedule: false,
                currentPlanDistancePerRun: currentPlanDistancePerRun,
                idealDistancePerRun: IDEAL_DISTANCE_PER_RUN
            };
        }
        
        // Calculate total remaining runs based on current frequency
        const remainingWeeks = remainingDays / 7;
        const totalRemainingRuns = Math.floor(remainingWeeks * runsPerWeek);
        
        // Calculate remaining runs after recovery period
        const remainingRunsAfterRecovery = totalRemainingRuns - recoveryRuns;
        
        if (remainingRunsAfterRecovery <= 0) {
            // Not enough runs left after recovery period
            const distancePerRecoveryRun = remainingDistance / recoveryRuns;
            return {
                isComplete: false,
                isBehindSchedule: true,
                currentPlanDistancePerRun: currentPlanDistancePerRun,
                idealDistancePerRun: IDEAL_DISTANCE_PER_RUN,
                totalRemainingRuns: totalRemainingRuns,
                remainingRunsAfterRecovery: 0,
                distancePerRecoveryRun: distancePerRecoveryRun,
                additionalPerRun: distancePerRecoveryRun - IDEAL_DISTANCE_PER_RUN,
                canRecover: true,
                isLastStretch: true
            };
        }
        
        // Calculate distance needed after recovery (4km per remaining run)
        const distanceNeededAfterRecovery = remainingRunsAfterRecovery * IDEAL_DISTANCE_PER_RUN;
        
        // Calculate distance needed during recovery period
        const distanceNeededInRecovery = remainingDistance - distanceNeededAfterRecovery;
        
        // Check if recovery is actually needed
        if (distanceNeededInRecovery <= 0) {
            // You're ahead of schedule or very close to completion
            return {
                isComplete: false,
                isBehindSchedule: false,
                currentPlanDistancePerRun: currentPlanDistancePerRun,
                idealDistancePerRun: IDEAL_DISTANCE_PER_RUN,
                totalRemainingRuns: totalRemainingRuns,
                isAheadOfSchedule: true
            };
        }
        
        // Calculate distance per recovery run
        const distancePerRecoveryRun = distanceNeededInRecovery / recoveryRuns;
        const additionalPerRun = distancePerRecoveryRun - IDEAL_DISTANCE_PER_RUN;
        
        return {
            isComplete: false,
            isBehindSchedule: true,
            currentPlanDistancePerRun: currentPlanDistancePerRun,
            idealDistancePerRun: IDEAL_DISTANCE_PER_RUN,
            totalRemainingRuns: totalRemainingRuns,
            remainingRunsAfterRecovery: remainingRunsAfterRecovery,
            distanceNeededAfterRecovery: distanceNeededAfterRecovery,
            distanceNeededInRecovery: distanceNeededInRecovery,
            distancePerRecoveryRun: distancePerRecoveryRun,
            additionalPerRun: additionalPerRun,
            canRecover: true,
            isLastStretch: false
        };
    }
}