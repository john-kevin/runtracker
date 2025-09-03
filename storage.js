// Local Storage Management
class StorageManager {
    constructor() {
        this.keys = {
            TOTAL_PROGRESS: 'runTracker_totalProgress',
            RUN_HISTORY: 'runTracker_runHistory',
            RUNS_PER_WEEK: 'runTracker_runsPerWeek',
            PINNED_PLANS: 'runTracker_pinnedPlans'
        };
    }

    // Get total progress
    getTotalProgress() {
        return parseFloat(localStorage.getItem(this.keys.TOTAL_PROGRESS)) || 0;
    }

    // Set total progress
    setTotalProgress(progress) {
        localStorage.setItem(this.keys.TOTAL_PROGRESS, progress.toString());
    }

    // Get run history
    getRunHistory() {
        const history = localStorage.getItem(this.keys.RUN_HISTORY);
        return history ? JSON.parse(history) : [];
    }

    // Add run to history with custom date
    addRun(distance, customDate = null) {
        const history = this.getRunHistory();
        const runDate = customDate || new Date().toISOString().split('T')[0];
        
        const newRun = {
            date: runDate,
            distance: parseFloat(distance),
            timestamp: Date.now()
        };
        
        // Check if there's already a run for this date
        const existingRunIndex = history.findIndex(run => run.date === runDate);
        
        if (existingRunIndex >= 0) {
            // Update existing run for this date
            history[existingRunIndex].distance += parseFloat(distance);
            history[existingRunIndex].timestamp = Date.now();
        } else {
            // Add new run and sort by date (newest first)
            history.push(newRun);
            history.sort((a, b) => new Date(b.date) - new Date(a.date));
        }
        
        localStorage.setItem(this.keys.RUN_HISTORY, JSON.stringify(history));
        
        // Update total progress
        const currentTotal = this.getTotalProgress();
        this.setTotalProgress(currentTotal + parseFloat(distance));
    }

    // Get runs per week setting
    getRunsPerWeek() {
        return parseInt(localStorage.getItem(this.keys.RUNS_PER_WEEK)) || 3;
    }

    // Set runs per week setting
    setRunsPerWeek(runs) {
        localStorage.setItem(this.keys.RUNS_PER_WEEK, runs.toString());
    }

    // Reset all data
    resetData() {
        localStorage.removeItem(this.keys.TOTAL_PROGRESS);
        localStorage.removeItem(this.keys.RUN_HISTORY);
        localStorage.removeItem(this.keys.PINNED_PLANS);
        // Keep runs per week setting
    }

    // Pinned Plans Management
    getPinnedPlans() {
        const plans = localStorage.getItem(this.keys.PINNED_PLANS);
        return plans ? JSON.parse(plans) : [];
    }

    savePinnedPlans(plans) {
        localStorage.setItem(this.keys.PINNED_PLANS, JSON.stringify(plans));
    }

    addPinnedPlan(plan) {
        const plans = this.getPinnedPlans();
        if (plans.length >= 3) {
            return false; // Max 3 plans
        }
        
        plan.id = Date.now().toString();
        plan.createdAt = new Date().toISOString();
        plans.push(plan);
        this.savePinnedPlans(plans);
        return true;
    }

    removePinnedPlan(planId) {
        const plans = this.getPinnedPlans();
        const filteredPlans = plans.filter(plan => plan.id !== planId);
        this.savePinnedPlans(filteredPlans);
    }

    updatePinnedPlanProgress(planId, completedRuns, remainingDistance) {
        const plans = this.getPinnedPlans();
        const plan = plans.find(p => p.id === planId);
        if (plan) {
            plan.completedRuns = completedRuns;
            plan.remainingRuns = plan.totalRuns - completedRuns;
            plan.remainingDistance = remainingDistance;
            plan.lastUpdated = new Date().toISOString();
            this.savePinnedPlans(plans);
        }
    }
}