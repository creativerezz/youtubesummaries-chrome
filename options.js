// Save options to chrome.storage
function saveOptions() {
    const buttonPosition = document.querySelector('input[name="buttonPosition"]:checked').value;
    const defaultTab = document.querySelector('input[name="defaultTab"]:checked').value;
    const theme = document.querySelector('input[name="theme"]:checked').value;

    chrome.storage.sync.set(
        {
            buttonPosition: buttonPosition,
            defaultTab: defaultTab,
            theme: theme
        },
        () => {
            // Update status to let user know options were saved.
            const status = document.getElementById('save-status');
            status.classList.add('visible');
            setTimeout(() => {
                status.classList.remove('visible');
            }, 2000);
        }
    );
}

// Restores select box and checkbox state using the preferences
// stored in chrome.storage.
function restoreOptions() {
    chrome.storage.sync.get(
        {
            buttonPosition: 'embedded',
            defaultTab: 'transcript',
            theme: 'system'
        },
        (items) => {
            document.querySelector(`input[name="buttonPosition"][value="${items.buttonPosition}"]`).checked = true;
            document.querySelector(`input[name="defaultTab"][value="${items.defaultTab}"]`).checked = true;
            document.querySelector(`input[name="theme"][value="${items.theme}"]`).checked = true;
        }
    );
}

document.addEventListener('DOMContentLoaded', restoreOptions);
document.querySelectorAll('input[type="radio"]').forEach(radio => {
    radio.addEventListener('change', saveOptions);
});
