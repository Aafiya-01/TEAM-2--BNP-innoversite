document.addEventListener('DOMContentLoaded', () => {

    // --- MOCK DATA ---
    // This object simulates the refined API response for the dashboard.
    // Replace this with a real `fetch` call to your backend.
    const mockApiDashboardResponse = {
        summary: {
            totalFilesProcessed: 152,
            successCount: 148,
            failureCount: 4,
            avgProcessingTimeSeconds: 15.4
        },
        dataQualityKPIs: {
            dataQualityScore: 97.5
        },
        fileProcessingStatus: {
            success: 148,
            failed: 4,
            in_progress: 2
        },
        filesProcessedByType: {
            csv: 50,
            json: 45,
            xlsx: 35,
            xml: 20,
            pdf: 2
        }
    };

    // --- Function to populate summary tiles ---
    function populateSummaryTiles(data) {
        document.getElementById('total-files-metric').textContent = data.summary.totalFilesProcessed;
        document.getElementById('success-metric').textContent = data.summary.successCount;
        document.getElementById('failure-metric').textContent = data.summary.failureCount;
        document.getElementById('avg-time-metric').textContent = `${data.summary.avgProcessingTimeSeconds}s`;
        document.getElementById('quality-score-metric').textContent = `${data.dataQualityKPIs.dataQualityScore}%`;
    }

    // --- Function to create the File Processing Status Chart (Pie Chart) ---
    function createFileStatusChart(data) {
        const ctx = document.getElementById('fileStatusChart').getContext('2d');
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Success', 'Failed', 'In Progress'],
                datasets: [{
                    label: 'File Status',
                    data: [data.success, data.failed, data.in_progress],
                    backgroundColor: [
                        '#10B981', // Emerald 500
                        '#EF4444', // Red 500
                        '#F59E0B'  // Amber 500
                    ],
                    borderColor: '#FFFFFF',
                    borderWidth: 4,
                    hoverOffset: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            font: {
                                family: 'Inter',
                                size: 14
                            },
                            boxWidth: 15,
                            padding: 20
                        }
                    }
                },
                cutout: '70%'
            }
        });
    }
    
    // --- Function to create the Files Processed by Type Chart (Bar Chart) ---
    function createFileTypeChart(data) {
        const ctx = document.getElementById('fileTypeChart').getContext('2d');
        const labels = Object.keys(data);
        const values = Object.values(data);
        
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels.map(label => label.toUpperCase()),
                datasets: [{
                    label: 'Number of Files',
                    data: values,
                    backgroundColor: '#3B82F6', // Blue 500
                    borderRadius: 5,
                    barThickness: 30
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false // Hide legend as it's self-explanatory
                    },
                    tooltip: {
                         callbacks: {
                            label: function(context) {
                                return ` ${context.raw} files`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: '#E5E7EB' // Gray 200
                        },
                         ticks: {
                            font: { family: 'Inter' }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                         ticks: {
                            font: { family: 'Inter' }
                        }
                    }
                }
            }
        });
    }


    // --- Initial Load ---
    populateSummaryTiles(mockApiDashboardResponse);
    createFileStatusChart(mockApiDashboardResponse.fileProcessingStatus);
    createFileTypeChart(mockApiDashboardResponse.filesProcessedByType);
});
