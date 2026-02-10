/**
 * ==========================================
 * TRANG CÁ NHÂN - PROFILE PAGE
 * ==========================================
 */

// Kiểm tra đăng nhập
const currentUser = userStorage.getCurrentUser();

if (!currentUser) {
    // Nếu chưa đăng nhập, chuyển về trang login
    alert('Vui lòng đăng nhập để truy cập trang cá nhân');
    window.location.href = 'login.html';
} else {
    // Load thông tin người dùng
    loadUserProfile();
}

/**
 * Load và hiển thị thông tin profile
 */
function loadUserProfile() {
    // Hiển thị avatar
    const profileAvatar = document.getElementById('profileAvatar');
    profileAvatar.src = currentUser.avatar;
    
    // Hiển thị username
    const profileUsername = document.getElementById('profileUsername');
    profileUsername.textContent = currentUser.username;
    
    // Hiển thị email
    const profileEmail = document.getElementById('profileEmail');
    profileEmail.textContent = currentUser.email;
    
    // Hiển thị ngày đăng ký
    const profileCreatedAt = document.getElementById('profileCreatedAt');
    const createdDate = new Date(currentUser.loginAt || Date.now());
    profileCreatedAt.textContent = createdDate.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

/**
 * Xử lý thay đổi avatar
 */
const avatarEditOverlay = document.getElementById('avatarEditOverlay');
const profileAvatarInput = document.getElementById('profileAvatarInput');
const profileAvatar = document.getElementById('profileAvatar');

// Click vào avatar để mở file picker
avatarEditOverlay.addEventListener('click', function() {
    profileAvatarInput.click();
});

// Xử lý khi chọn file ảnh mới
profileAvatarInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    
    if (file) {
        // Kiểm tra file có phải là ảnh không
        if (!file.type.startsWith('image/')) {
            showNotification('Vui lòng chọn file ảnh (JPG, PNG, GIF)', 'error');
            return;
        }
        
        // Kiểm tra kích thước file (tối đa 2MB)
        if (file.size > 2 * 1024 * 1024) {
            showNotification('Kích thước ảnh không được vượt quá 2MB', 'error');
            return;
        }
        
        // Đọc file và cập nhật avatar
        const reader = new FileReader();
        
        reader.onload = function(event) {
            const avatarBase64 = event.target.result;
            
            // Hiển thị preview ngay lập tức
            profileAvatar.src = avatarBase64;
            
            // Lưu vào database
            const result = userStorage.updateAvatar(currentUser.id, avatarBase64);
            
            if (result.success) {
                showNotification('Cập nhật avatar thành công!', 'success');
                console.log('✅ Avatar updated successfully');
                
                // Reload user info
                setTimeout(() => {
                    window.location.reload();
                }, 1500);
            } else {
                showNotification('Có lỗi khi cập nhật avatar', 'error');
                // Khôi phục avatar cũ
                profileAvatar.src = currentUser.avatar;
            }
        };
        
        reader.onerror = function() {
            showNotification('Có lỗi khi đọc file ảnh', 'error');
        };
        
        reader.readAsDataURL(file);
    }
});

/**
 * Hiển thị thông báo
 */
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = 'avatar-success';
    notification.style.backgroundColor = type === 'success' ? '#4bb543' : '#ff4757';
    
    notification.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            ${type === 'success' 
                ? '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>'
                : '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>'
            }
        </svg>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Tự động xóa sau 3 giây
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

/**
 * Xử lý đăng xuất
 */
const logoutBtnProfile = document.getElementById('logoutBtnProfile');
logoutBtnProfile.addEventListener('click', function() {
    if (confirm('Bạn có chắc muốn đăng xuất?')) {
        userStorage.logoutUser();
        window.location.href = 'login.html';
    }
});

console.log('✅ Profile page loaded');