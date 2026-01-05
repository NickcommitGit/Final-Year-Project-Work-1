document.getElementById('promptForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const prompt = document.getElementById('prompt').value;

    const responseContainer = document.getElementById('responseContainer');
    const acceptButton = document.getElementById('acceptBtn');
    const rejectButton = document.getElementById('rejectBtn');

    responseContainer.innerHTML = '';  // Clear previous output
    acceptButton.style.display = 'none';
    rejectButton.style.display = 'none';

    try {
        const res = await fetch('/api/generate-response', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ prompt })
        });

        const data = await res.json();

        // Parse and render markdown as HTML
        const htmlOutput = marked.parse(data.response);
        responseContainer.innerHTML = htmlOutput;

        // Show Accept/Reject buttons
        acceptButton.style.display = 'inline-block';
        rejectButton.style.display = 'inline-block';

    } catch (error) {
        console.error('Error:', error);
        responseContainer.textContent = 'Failed to generate a response. Please try again.';
    }
});

// Accept button
document.getElementById('acceptBtn').addEventListener('click', () => {
    alert('You accepted the roadmap!');
    // Additional logic can be added here
});

// Reject button
document.getElementById('rejectBtn').addEventListener('click', () => {
    alert('You rejected the roadmap!');
    // Additional logic can be added here
});
