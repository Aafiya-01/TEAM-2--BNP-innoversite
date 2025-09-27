document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const uploadListContainer = document.getElementById('uploadListContainer');
    const browseBtn = document.querySelector('.browse-btn');

    // Trigger file input click when browse button or drop zone is clicked
    browseBtn.addEventListener('click', () => fileInput.click());
    dropZone.addEventListener('click', () => fileInput.click());

    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });

    // Highlight drop zone when item is dragged over it
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.add('drag-over'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.remove('drag-over'), false);
    });

    // Handle dropped files
    dropZone.addEventListener('drop', handleDrop, false);

    // Handle file selection from browse
    fileInput.addEventListener('change', (e) => {
        handleFiles(e.target.files);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        handleFiles(files);
    }

    function handleFiles(files) {
        [...files].forEach(uploadFile);
    }

    function uploadFile(file, index) {
        // Create the UI elements for the file item
        const fileId = `file-${Date.now()}-${Math.random().toString(36).substring(2)}`;
        const fileItemHTML = `
            <div class="file-item" id="${fileId}">
                <div class="file-icon">📄</div>
                <div class="file-details">
                    <div class="file-name">${file.name}</div>
                    <div class="file-size">${formatFileSize(file.size)}</div>
                    <div class="progress-bar">
                        <div class="progress-bar-fill"></div>
                    </div>
                </div>
                <div class="file-status status-uploading">Uploading...</div>
            </div>
        `;
        uploadListContainer.insertAdjacentHTML('afterbegin', fileItemHTML);

        const fileItemNode = document.getElementById(fileId);
        const progressBarFill = fileItemNode.querySelector('.progress-bar-fill');
        const fileStatus = fileItemNode.querySelector('.file-status');
        
        // --- SIMULATED UPLOAD LOGIC ---
        // In a real application, you would use FormData and XMLHttpRequest or Fetch API
        
        const xhr = new XMLHttpRequest();
        const formData = new FormData();
        formData.append('file', file);

        xhr.upload.addEventListener('progress', e => {
            if (e.lengthComputable) {
                const percentComplete = Math.round((e.loaded / e.total) * 100);
                progressBarFill.style.width = percentComplete + '%';
            }
        });

        xhr.addEventListener('load', () => {
            if (xhr.status === 200 || xhr.status === 201) { // Success
                progressBarFill.style.width = '100%';
                progressBarFill.classList.add('bg-success');
                fileStatus.textContent = 'Completed ✅';
                fileStatus.classList.remove('status-uploading');
                fileStatus.classList.add('status-complete');
            } else { // Error
                handleUploadError();
            }
        });

        xhr.addEventListener('error', handleUploadError);
        
        function handleUploadError() {
            progressBarFill.style.width = '100%';
            progressBarFill.classList.add('bg-error');
            fileStatus.textContent = 'Failed ❌';
            fileStatus.classList.remove('status-uploading');
            fileStatus.classList.add('status-error');
        }

        // !! IMPORTANT !!
        // Replace '/upload-endpoint' with your actual backend API endpoint.
        // For this demo, we'll use a mock API that simulates a successful upload after a delay.
        xhr.open('POST', 'https://reqres.in/api/users'); // A sample free mock API endpoint
        xhr.send(formData);
    }
    
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
});