// Main Application Logic
class RunTrackerApp {
    constructor() {
        this.storage = new StorageManager();
        this.calculator = new DistanceCalculator();
        this.tracker = new ProgressTracker(this.calculator, this.storage);
        
        this.initializeApp();
        this.bindEvents();
    }

    initializeApp() {
        // Load saved runs per week setting
        const savedRunsPerWeek = this.storage.getRunsPerWeek();
        document.getElementById('runsPerWeek').value = savedRunsPerWeek;
        
        // Set today's date as default
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('runDate').value = today;
        
        // Set min and max dates for the challenge period
        document.getElementById('runDate').min = '2025-09-01';
        document.getElementById('runDate').max = '2025-11-26';
        
        // Set recovery runs limits and default value
        this.setRecoveryRunsLimits();
        
        // Update displays
        this.updateCalculatorResults();
        this.tracker.updateProgressDisplay();
        this.tracker.updateRunHistory();
        this.calculateRecoveryPlan();
    }

    bindEvents() {
        // Calculator button
        document.getElementById('calculateBtn').addEventListener('click', () => {
            this.updateCalculatorResults();
        });

        // Runs per week input change
        document.getElementById('runsPerWeek').addEventListener('input', () => {
            const runsPerWeek = parseInt(document.getElementById('runsPerWeek').value);
            this.storage.setRunsPerWeek(runsPerWeek);
            this.updateCalculatorResults();
            this.calculateRecoveryPlan(); // Update recovery plan when training plan changes
            this.setRecoveryRunsLimits(); // Update recovery runs limits when runs per week changes
        });

        // Add progress button
        document.getElementById('addProgressBtn').addEventListener('click', () => {
            this.addProgress();
        });

        // Enter key on distance input
        document.getElementById('runDistance').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addProgress();
            }
        });

        // Reset button
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.tracker.resetProgress();
        });

        // Recovery calculator button
        document.getElementById('calculateRecoveryBtn').addEventListener('click', () => {
            this.calculateRecoveryPlan();
        });

        // Recovery runs input change
        document.getElementById('recoveryRuns').addEventListener('input', () => {
            this.calculateRecoveryPlan();
        });
    }

    updateCalculatorResults() {
        const runsPerWeek = parseInt(document.getElementById('runsPerWeek').value);
        
        if (runsPerWeek < 1 || runsPerWeek > 7) {
            document.getElementById('calculatorResults').innerHTML = 
                '<p style="color: #e53e3e;">Please enter a valid number of runs per week (1-7)</p>';
            return;
        }

        const distancePerRun = this.calculator.calculateDistancePerRun(runsPerWeek);
        const weeklyDistance = this.calculator.calculateWeeklyDistance(runsPerWeek);
        const totalRuns = runsPerWeek * this.calculator.TOTAL_WEEKS;
        
        // Calculate remaining runs for consistency with recovery plan
        const remainingDays = this.calculator.getRemainingDays();
        const remainingWeeks = remainingDays / 7;
        const remainingRuns = Math.floor(remainingWeeks * runsPerWeek);

        const resultsHTML = `
            <h3>Training Plan</h3>
            <p><strong>Distance per run:</strong> ${this.calculator.formatDistance(distancePerRun)} km</p>
            <p><strong>Weekly distance:</strong> ${this.calculator.formatDistance(weeklyDistance)} km</p>
            <p><strong>Total runs for full period:</strong> ${totalRuns} runs (${this.calculator.TOTAL_WEEKS} weeks)</p>
            <p><strong>Remaining runs from today:</strong> ${remainingRuns} runs (${remainingDays} days left)</p>
        `;

        document.getElementById('calculatorResults').innerHTML = resultsHTML;
    }

    addProgress() {
        const distanceInput = document.getElementById('runDistance');
        const dateInput = document.getElementById('runDate');
        const distance = parseFloat(distanceInput.value);
        const selectedDate = dateInput.value;

        if (isNaN(distance) || distance <= 0) {
            alert('Please enter a valid distance greater than 0');
            return;
        }

        if (!selectedDate) {
            alert('Please select a date');
            return;
        }

        if (this.tracker.addProgress(distance, selectedDate)) {
            distanceInput.value = '';
            
            // Show success message briefly
            const button = document.getElementById('addProgressBtn');
            const originalText = button.textContent;
            button.textContent = 'Added!';
            button.style.background = 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)';
            
            setTimeout(() => {
                button.textContent = originalText;
                button.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
            }, 1500);
            
            // Update recovery plan after adding progress
            this.calculateRecoveryPlan();
        }
    }

    calculateRecoveryPlan() {
        const recoveryRuns = parseInt(document.getElementById('recoveryRuns').value);
        const runsPerWeek = parseInt(document.getElementById('runsPerWeek').value);
        const currentProgress = this.storage.getTotalProgress();
        
        // Calculate dynamic maximum based on remaining runs
        const remainingDays = this.calculator.getRemainingDays();
        const remainingWeeks = remainingDays / 7;
        const totalRemainingRuns = Math.floor(remainingWeeks * runsPerWeek);
        
        if (recoveryRuns < 1 || recoveryRuns > totalRemainingRuns) {
            document.getElementById('recoveryResults').innerHTML = 
                `<p style="color: #e53e3e;">Please enter a valid number of recovery runs (1-${totalRemainingRuns})</p>`;
            return;
        }

        if (runsPerWeek < 1 || runsPerWeek > 7) {
            document.getElementById('recoveryResults').innerHTML = 
                '<p style="color: #e53e3e;">Please set a valid runs per week (1-7) first</p>';
            return;
        }

        const recoveryPlan = this.calculator.calculateRecoveryPlan(currentProgress, recoveryRuns, runsPerWeek);
        
        if (recoveryPlan.isComplete) {
            document.getElementById('recoveryResults').innerHTML = `
                <div class="recovery-complete">
                    <h3>🎉 ${recoveryPlan.message}</h3>
                </div>
            `;
            return;
        }

        let resultsHTML = '';
        
        if (recoveryPlan.isBehindSchedule) {
            resultsHTML += `
                <div class="recovery-status deficit">
                    <h3>📊 Current Status</h3>
                    <p><strong>Training Plan:</strong> ${runsPerWeek} runs/week at ${this.calculator.formatDistance(recoveryPlan.currentPlanDistancePerRun)} km per run</p>
                    <p><strong>Ideal Target:</strong> ${this.calculator.formatDistance(recoveryPlan.idealDistancePerRun)} km per run</p>
                    <p><strong>Status:</strong> Behind schedule (need to catch up to reach 4km per run ideal)</p>
                    <p><strong>Current progress:</strong> ${this.calculator.formatDistance(currentProgress)} km</p>
                    <p><strong>Remaining distance:</strong> ${this.calculator.formatDistance(250 - currentProgress)} km</p>
                </div>
                
                <div class="recovery-plan">
                    <h3>🎯 Recovery Plan</h3>
                    ${recoveryPlan.isLastStretch ? `
                        <p><strong>Final Sprint:</strong> Only ${recoveryPlan.totalRemainingRuns} runs left!</p>
                        <p>Run <strong>${this.calculator.formatDistance(recoveryPlan.distancePerRecoveryRun)} km</strong> for each of the next <strong>${recoveryRuns} runs</strong></p>
                        <p>This will complete your 250km challenge!</p>
                    ` : `
                        <p><strong>Recovery Strategy:</strong></p>
                        <p>Run <strong>${this.calculator.formatDistance(recoveryPlan.distancePerRecoveryRun)} km</strong> for each of the next <strong>${recoveryRuns} runs</strong></p>
                        <p>Then run exactly <strong>4km</strong> for each of the remaining <strong>${recoveryPlan.remainingRunsAfterRecovery} runs</strong></p>
                        
                        ${recoveryPlan.additionalPerRun > 0 ? `
                            <p>That's <strong>+${this.calculator.formatDistance(recoveryPlan.additionalPerRun)} km</strong> extra per recovery run</p>
                        ` : recoveryPlan.additionalPerRun < 0 ? `
                            <p>That's <strong>${this.calculator.formatDistance(Math.abs(recoveryPlan.additionalPerRun))} km less</strong> than 4km per recovery run</p>
                        ` : `
                            <p>That's exactly your ideal 4km pace!</p>
                        `}
                        
                        <p class="recovery-success">✅ After this recovery period, you can maintain exactly 4km runs!</p>
                    `}
                </div>
            `;
        } else {
            resultsHTML = `
                <div class="recovery-status ahead">
                    <h3>🎉 Great Job!</h3>
                    <p>You're on track or ahead of schedule!</p>
                    <p><strong>Training Plan:</strong> ${runsPerWeek} runs/week at ${this.calculator.formatDistance(recoveryPlan.currentPlanDistancePerRun)} km per run</p>
                    <p><strong>Ideal Target:</strong> ${this.calculator.formatDistance(recoveryPlan.idealDistancePerRun)} km per run</p>
                    ${recoveryPlan.isAheadOfSchedule ? `
                        <p><strong>Status:</strong> You're ahead of schedule! Only ${this.calculator.formatDistance(250 - currentProgress)} km remaining</p>
                        <p>You can run less than 4km per session and still complete the challenge on time.</p>
                    ` : `
                        <p><strong>Status:</strong> Your plan allows for ≤4km runs - you're doing great!</p>
                    `}
                    <p><strong>Current progress:</strong> ${this.calculator.formatDistance(currentProgress)} km</p>
                    ${!recoveryPlan.isAheadOfSchedule ? `
                        <p>Keep running your planned ${this.calculator.formatDistance(recoveryPlan.currentPlanDistancePerRun)} km per session.</p>
                    ` : ''}
                </div>
            `;
        }

        document.getElementById('recoveryResults').innerHTML = resultsHTML;
    }

    setRecoveryRunsLimits() {
        const remainingDays = this.calculator.getRemainingDays();
        const runsPerWeek = parseInt(document.getElementById('runsPerWeek').value) || this.storage.getRunsPerWeek();
        const remainingWeeks = remainingDays / 7;
        const totalRemainingRuns = Math.floor(remainingWeeks * runsPerWeek);

        const recoveryInput = document.getElementById('recoveryRuns');
        recoveryInput.max = Math.max(1, totalRemainingRuns);
        
        // Always set default value to total remaining runs
        recoveryInput.value = Math.max(1, totalRemainingRuns);
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new RunTrackerApp();
});