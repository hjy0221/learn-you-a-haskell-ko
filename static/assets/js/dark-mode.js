// Dark Mode Toggle Functionality for Learn You a Haskell

(function() {
    'use strict';
    
    // Check for saved theme preference or default to light mode
    const currentTheme = localStorage.getItem('theme') || 'light';
    
    // Apply the theme immediately to prevent flash
    if (currentTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
    
    // Create and add the toggle button
    function createToggleButton() {
        const toggleButton = document.createElement('button');
        toggleButton.className = 'dark-mode-toggle';
        toggleButton.setAttribute('aria-label', '다크 모드 전환');
        toggleButton.setAttribute('title', '다크 모드 전환');
        
        // Set initial icon based on current theme
        updateButtonIcon(toggleButton);
        
        // Add click handler
        toggleButton.addEventListener('click', function() {
            document.body.classList.toggle('dark-mode');
            
            // Save preference
            if (document.body.classList.contains('dark-mode')) {
                localStorage.setItem('theme', 'dark');
            } else {
                localStorage.setItem('theme', 'light');
            }
            
            // Update button icon
            updateButtonIcon(toggleButton);
        });
        
        document.body.appendChild(toggleButton);
    }
    
    function updateButtonIcon(button) {
        if (document.body.classList.contains('dark-mode')) {
            button.textContent = '☀️';
            button.setAttribute('title', '라이트 모드로 전환');
            button.setAttribute('aria-label', '라이트 모드로 전환');
        } else {
            button.textContent = '🌙';
            button.setAttribute('title', '다크 모드로 전환');
            button.setAttribute('aria-label', '다크 모드로 전환');
        }
    }
    
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', createToggleButton);
    } else {
        createToggleButton();
    }
})();
