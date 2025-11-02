document.addEventListener('DOMContentLoaded', () => {
    let leavesActive = true; // Track whether leaves are active
    const toggleLeavesBtn = document.getElementById('toggle-leaves-btn');
    const leavesContainer = document.getElementById('leaves-container');
    let leafInterval; // Variable to store the interval ID

    toggleLeavesBtn.addEventListener('click', () => {
        leavesActive = !leavesActive; // Toggle the state
        if (leavesActive) {
            toggleLeavesBtn.textContent = 'Stop Leaves';
            leafInterval = setInterval(createLeaf, 500); // Start creating leaves
        } else {
            toggleLeavesBtn.textContent = 'Start Leaves';
            clearInterval(leafInterval); // Stop creating leaves
        }
    });

    function createLeaf() {
        const leaf = document.createElement('div');
        leaf.className = 'leaf';
        leaf.style.left = Math.random() * 100 + 'vw'; // Random horizontal position
        leaf.style.animationDuration = Math.random() * 3 + 2 + 's'; // Random fall duration
        leavesContainer.appendChild(leaf);

        // Remove leaf after animation ends
        leaf.addEventListener('animationend', () => {
            leavesContainer.removeChild(leaf);
        });
    }
});
