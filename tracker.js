// Progress Tracker Module
class ProgressTracker {
    constructor(calculator, storageManager) {
        this.calculator = calculator;
        this.storage = storageManager;
    }

    updateProgressDisplay() {
        const totalProgress = this.storage.getTotalProgress();
        const remainingDistance = this.calculator.TOTAL_DISTANCE - totalProgress;
        const remainingDays = this.calculator.getRemainingDays();
        const dailyTarget = this.calculator.calculateDailyTargetForRemainingDays(totalProgress);
        const progressPercentage = this.calculator.getProgressPercentage(totalProgress);

        // Update display elements
        document.getElementById('totalProgress').textContent = `${this.calculator.formatDistance(totalProgress)} km`;
        document.getElementById('remainingDistance').textContent = `${this.calculator.formatDistance(Math.max(0, remainingDistance))} km`;
        document.getElementById('daysLeft').textContent = `${remainingDays} days`;
        document.getElementById('dailyTarget').textContent = `${this.calculator.formatDistance(Math.max(0, dailyTarget))} km/day`;
        document.getElementById('progressPercent').textContent = `${this.calculator.formatDistance(progressPercentage)}%`;

        // Update progress bar
        const progressFill = document.getElementById('progressFill');
        progressFill.style.width = `${Math.min(100, progressPercentage)}%`;

        // Update progress bar color based on progress
        if (progressPercentage >= 100) {
            progressFill.style.background = 'linear-gradient(90deg, #48bb78 0%, #38a169 100%)';
        } else if (progressPercentage >= 75) {
            progressFill.style.background = 'linear-gradient(90deg, #48bb78 0%, #38a169 100%)';
        } else if (progressPercentage >= 50) {
            progressFill.style.background = 'linear-gradient(90deg, #ed8936 0%, #dd6b20 100%)';
        } else {
            progressFill.style.background = 'linear-gradient(90deg, #e53e3e 0%, #c53030 100%)';
        }
    }

    addProgress(distance, customDate = null) {
        if (distance <= 0) {
            alert('Please enter a valid distance greater than 0');
            return false;
        }

        // Validate date is within the challenge period
        if (customDate) {
            const selectedDate = new Date(customDate);
            const startDate = new Date('2025-09-01');
            const endDate = new Date('2025-11-26');
            
            if (selectedDate < startDate || selectedDate > endDate) {
                alert('Selected date must be within the challenge period (September 1 - November 26, 2025)');
                return false;
            }
        }

        this.storage.addRun(distance, customDate);
        this.updateProgressDisplay();
        this.updateRunHistory();
        return true;
    }

    updateRunHistory() {
        const history = this.storage.getRunHistory();
        const historyContainer = document.getElementById('runHistory');

        if (history.length === 0) {
            historyContainer.innerHTML = '<div class="empty-history">No runs recorded yet</div>';
            return;
        }

        const historyHTML = history.map(run => `
            <div class="history-item">
                <span class="history-date">${this.formatDate(run.date)}</span>
                <span class="history-distance">${this.calculator.formatDistance(run.distance)} km</span>
            </div>
        `).join('');

        historyContainer.innerHTML = historyHTML;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const options = { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            weekday: 'short'
        };
        return date.toLocaleDateString('en-US', options);
    }

    resetProgress() {
        if (confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
            this.storage.resetData();
            this.updateProgressDisplay();
            this.updateRunHistory();
            return true;
        }
        return false;
    }
}