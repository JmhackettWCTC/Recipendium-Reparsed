// Please see documentation at https://learn.microsoft.com/aspnet/core/client-side/bundling-and-minification
// for details on configuring this project to bundle and minify static web assets.

// Write your JavaScript code.

// Navbar dropdown toggle
document.addEventListener('DOMContentLoaded', function () {
    const dropdowns = document.querySelectorAll('.nav-dropdown .dropdown-toggle');

    function closeDropdowns() {
        dropdowns.forEach(function (button) {
            button.setAttribute('aria-expanded', 'false');
            const menu = button.nextElementSibling;
            if (menu) {
                menu.classList.remove('show');
            }
        });
    }

    dropdowns.forEach(function (button) {
        button.addEventListener('click', function () {
            const menu = this.nextElementSibling;
            const isExpanded = this.getAttribute('aria-expanded') === 'true';
            this.setAttribute('aria-expanded', String(!isExpanded));
            if (menu) {
                menu.classList.toggle('show');
            }
        });
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', function (e) {
        if (!e.target.closest('.nav-dropdown')) {
            closeDropdowns();
        }
    });

    document.addEventListener('focusin', function (e) {
        if (!e.target.closest('.nav-dropdown')) {
            closeDropdowns();
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;

        const openDropdown = Array.from(dropdowns).find(function (button) {
            return button.getAttribute('aria-expanded') === 'true';
        });
        if (openDropdown) {
            closeDropdowns();
            openDropdown.focus();
        }
    });
});
