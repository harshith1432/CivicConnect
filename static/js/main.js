document.addEventListener('DOMContentLoaded', () => {
    
    // Utility: XSS Protection
    const escapeHtml = (str) => {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    };


    // ─── THEME SYSTEM ───────────────────────────────────────────────
    function applyThemeIcon() {
        const isDark = !document.body.classList.contains('light-theme');
        document.querySelectorAll('#theme-icon').forEach(el => {
            el.className = isDark ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
        });
    }
    function toggleTheme() {
        document.body.classList.toggle('light-theme');
        document.documentElement.classList.toggle('light-theme');
        const t = document.body.classList.contains('light-theme') ? 'light' : 'dark';
        localStorage.setItem('theme', t);
        applyThemeIcon();
    }
    applyThemeIcon();
    document.getElementById('theme-toggle')?.addEventListener('click', (e) => {
        e.preventDefault();
        toggleTheme();
    });
    document.getElementById('settings-theme-toggle')?.addEventListener('click', (e) => {
        e.preventDefault();
        toggleTheme();
    });

    // ─── MORE MENU (Sidebar) ─────────────────────────────────────────
    const moreBtn = document.getElementById('more-btn');
    const moreMenu = document.getElementById('more-menu');
    if (moreBtn && moreMenu) {
        moreBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            moreMenu.classList.toggle('open');
        });
        document.addEventListener('click', () => moreMenu.classList.remove('open'));
        moreMenu.addEventListener('click', (e) => e.stopPropagation());
    }

    // ─── ACTIVE NAV STATE ────────────────────────────────────────────
    const currentPath = window.location.pathname;
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });

    // ─── SIDEBAR COLLAPSE (narrow screens 768-900px) ─────────────────
    function handleSidebarSize() {
        const sidebar = document.querySelector('.sidebar');
        if (!sidebar) return;
        if (window.innerWidth < 900) {
            sidebar.style.width = '72px';
            sidebar.querySelectorAll('span').forEach(s => s.style.display = 'none');
            sidebar.querySelectorAll('.logo-full').forEach(s => s.style.display = 'none');
            sidebar.querySelectorAll('.logo-icon').forEach(s => s.style.display = 'block');
        } else {
            sidebar.style.width = '';
            sidebar.querySelectorAll('span').forEach(s => s.style.display = '');
            sidebar.querySelectorAll('.logo-full').forEach(s => s.style.display = '');
            sidebar.querySelectorAll('.logo-icon').forEach(s => s.style.display = 'none');
        }
        const mc = document.querySelector('.main-content');
        if (mc) mc.style.marginLeft = sidebar.style.width || '';
    }
    handleSidebarSize();
    window.addEventListener('resize', handleSidebarSize);

    // ─── AUTO-DISMISS FLASH MESSAGES ─────────────────────────────────
    document.querySelectorAll('.flashes li').forEach(flashItem => {
        setTimeout(() => {
            flashItem.style.transition = 'opacity 0.5s, transform 0.5s';
            flashItem.style.opacity = '0';
            flashItem.style.transform = 'translateY(-10px)';
            setTimeout(() => flashItem.remove(), 500);
        }, 4000);
    });

    // ─── MESSAGES PAGE ───────────────────────────────────────────────
    document.querySelectorAll('.msg-user-row').forEach(row => {
        row.addEventListener('click', () => {
            const userId = row.dataset.userId;
            const userName = row.dataset.userName;
            if (userId) openChat(userId, userName);
            // On mobile: switch views
            if (window.innerWidth <= 768) {
                document.querySelector('.messages-sidebar')?.classList.add('hidden-mobile');
                document.querySelector('#active-chat')?.classList.add('full-mobile');
            }
        });
    });

    const chatBackBtn = document.querySelector('.chat-back-btn');
    if (chatBackBtn) {
        chatBackBtn.addEventListener('click', () => {
            document.querySelector('.messages-sidebar')?.classList.remove('hidden-mobile');
            document.querySelector('#active-chat')?.classList.remove('full-mobile');
        });
    }

    // ─── CHAT SEND MESSAGE ───────────────────────────────────────────
    const chatForm = document.getElementById('chat-form');
    if (chatForm) {
        chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const input = chatForm.querySelector('.chat-input');
            const text = input.value.trim();
            if (!text) return;
            appendMessage(text, true);
            input.value = '';

            // Simulate reply after delay
            setTimeout(() => {
                const replies = [
                    'Thank you for reporting this issue!',
                    'We\'ve logged your civic report.',
                    'The department has been notified.',
                    'A team will inspect this shortly.',
                ];
                appendMessage(replies[Math.floor(Math.random() * replies.length)], false);
            }, 1500);
        });
    }

    function appendMessage(text, isSent) {
        const container = document.getElementById('chat-messages');
        if (!container) return;
        const div = document.createElement('div');
        div.className = 'chat-msg ' + (isSent ? 'chat-msg-sent' : 'chat-msg-recv');
        div.innerHTML = `<div class="chat-bubble">${escapeHtml(text)}</div>`;
        container.appendChild(div);
        container.scrollTop = container.scrollHeight;
    }


    // ─── MSG TABS ────────────────────────────────────────────────────
    document.querySelectorAll('.msg-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.msg-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
        });
    });

    // ─── EXPLORE FILTER TABS ─────────────────────────────────────────
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            filterExploreGrid(tab.dataset.dept);
        });
    });

    function filterExploreGrid(dept) {
        document.querySelectorAll('.explore-item').forEach(item => {
            if (!dept || dept === 'all' || item.dataset.dept === dept) {
                item.style.display = '';
            } else {
                item.style.display = 'none';
            }
        });
    }

    // ─── SEARCH INPUT ────────────────────────────────────────────────
    const searchInput = document.querySelector('.search-input');
    const searchClear = document.querySelector('.search-clear');
    if (searchInput && searchClear) {
        searchInput.addEventListener('input', () => {
            searchClear.style.display = searchInput.value ? 'block' : 'none';
        });
        searchClear.addEventListener('click', () => {
            searchInput.value = '';
            searchClear.style.display = 'none';
            searchInput.focus();
        });
    }

    // ─── FOLLOW BUTTONS ──────────────────────────────────────────────
    document.querySelectorAll('.btn-follow').forEach(btn => {
        btn.addEventListener('click', () => {
            const isFollowing = btn.textContent.trim() === 'Following';
            btn.textContent = isFollowing ? 'Follow' : 'Following';
            btn.classList.toggle('following');
        });
    });

    // ─── POST MODAL (Global) ──────────────────────────────────────────
    let currentPmPostId = null;

    window.openPostModal = async function(postId) {
        const modal = document.getElementById('post-viewer');
        if (!modal) return;

        // Show loading state
        const mediaWrap = document.getElementById('pm-media');
        if (mediaWrap) mediaWrap.innerHTML = '<div class="pm-loading"><i class="fa-solid fa-spinner fa-spin"></i></div>';
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';

        try {
            const response = await fetch(`/post/${postId}/json`);
            if (!response.ok) throw new Error('Post not found');
            const data = await response.json();
            currentPmPostId = postId;

            // Media
            const isVideo = data.media_url && (data.media_url.endsWith('.mp4') || data.media_url.endsWith('.webm') || data.media_url.endsWith('.mov'));
            if (isVideo) {
                mediaWrap.innerHTML = `<video src="${data.media_url}" controls autoplay loop></video>`;
            } else if (data.media_url) {
                mediaWrap.innerHTML = `<img src="${data.media_url}" alt="">`;
            } else {
                mediaWrap.innerHTML = `<div class="pm-no-media"><i class="fa-solid fa-building"></i></div>`;
            }

            // User Info
            document.getElementById('pm-avatar').src = data.avatar;
            document.getElementById('pm-avatar-caption').src = data.avatar;
            document.getElementById('pm-username').textContent = data.username;
            document.getElementById('pm-username-caption').textContent = data.username;
            document.getElementById('pm-caption').innerHTML = `<strong>${data.username}</strong> ${escapeHtml(data.caption)}`;
            
            // Tags & Date
            document.getElementById('pm-dept').textContent = data.department;
            const locSpan = document.querySelector('#pm-loc span');
            if (locSpan) locSpan.textContent = data.location || 'N/A';
            document.getElementById('pm-date').textContent = data.created_at;

            // Likes
            document.getElementById('pm-likes-count').textContent = data.likes_count;
            const likeIcon = document.getElementById('pm-like-icon');
            likeIcon.className = data.is_liked ? 'fa-solid fa-heart active' : 'fa-regular fa-heart';

            // Follow link
            const followLink = document.querySelector('.pm-follow-link');
            if (data.user_id === window.currentUser.id) {
                followLink.style.display = 'none';
            } else {
                followLink.style.display = 'inline';
                followLink.textContent = data.is_following ? '• Following' : '• Follow';
                followLink.classList.toggle('following', data.is_following);
                followLink.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.handleFollow(data.username, followLink);
                };
            }

            // Comments
            const commentsContainer = document.getElementById('pm-comments');
            commentsContainer.innerHTML = '';
            data.comments.forEach(c => {
                const cDiv = document.createElement('div');
                cDiv.className = 'pm-comment-item';
                cDiv.innerHTML = `
                    <div class="pm-comment-row">
                        <img src="https://ui-avatars.com/api/?name=${c.username}&background=random" class="pm-avatar" alt="">
                        <div class="pm-comment-text">
                            <strong>${c.username}</strong> ${escapeHtml(c.text)}
                            <div class="pm-comment-time">${c.created_at}</div>
                        </div>
                    </div>
                `;
                commentsContainer.appendChild(cDiv);
            });

            // Input Reset
            const postBtn = document.getElementById('pm-post-btn');
            const commentInput = document.getElementById('pm-comment-input');
            commentInput.value = '';
            postBtn.classList.remove('active');

            commentInput.oninput = () => {
                postBtn.classList.toggle('active', commentInput.value.trim().length > 0);
            };
            
            commentInput.onkeydown = (e) => {
                if (e.key === 'Enter' && commentInput.value.trim().length > 0) {
                    window.handlePmComment();
                }
            };

        } catch (err) {
            console.error('Error opening post modal:', err);
            modal.style.display = 'none';
            document.body.style.overflow = '';
            alert('Could not load post details.');
        }
    };

    window.closePostModal = function() {
        const modal = document.getElementById('post-viewer');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
            const vid = modal.querySelector('video');
            if (vid) vid.pause();
        }
    };

    window.handlePmLike = async function() {
        if (!currentPmPostId) return;
        const icon = document.getElementById('pm-like-icon');
        const countEl = document.getElementById('pm-likes-count');
        const isLiked = icon.classList.contains('fa-solid');

        // Optimistic UI
        const newStatus = isLiked ? 'regular' : 'solid';
        icon.className = `fa-${newStatus} fa-heart ${newStatus === 'solid' ? 'active' : ''}`;
        
        try {
            const response = await fetch(`/post/${currentPmPostId}/like`, { method: 'POST' });
            const data = await response.json();
            
            // Sync with actual data
            icon.className = data.status === 'liked' ? 'fa-solid fa-heart active' : 'fa-regular fa-heart';
            countEl.textContent = data.like_count;

            // Also update the post on the main feed if it exists
            const feedPost = document.getElementById(`post-${currentPmPostId}`);
            if (feedPost) {
                const feedBtn = feedPost.querySelector(`.like-btn`);
                const feedIcon = feedPost.querySelector(`.like-btn i`);
                const feedCount = document.getElementById(`likes-count-${currentPmPostId}`);
                if (feedIcon) feedIcon.className = icon.className;
                if (feedBtn) feedBtn.classList.toggle('liked', data.status === 'liked');
                if (feedCount) feedCount.textContent = `${data.like_count} like${data.like_count !== 1 ? 's' : ''}`;
            }
        } catch (err) {
            console.error('Like error:', err);
        }
    };

    window.handlePmComment = async function() {
        if (!currentPmPostId) return;
        const input = document.getElementById('pm-comment-input');
        const text = input.value.trim();
        if (!text) return;

        try {
            const response = await fetch(`/post/${currentPmPostId}/comment`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            });
            const data = await response.json();
            
            if (data.status === 'success') {
                // Append to modal
                const commentsContainer = document.getElementById('pm-comments');
                const cDiv = document.createElement('div');
                cDiv.className = 'pm-comment-item';
                const username = data.comment.username;
                cDiv.innerHTML = `
                    <img src="https://ui-avatars.com/api/?name=${username}&background=random" class="pm-avatar" alt="">
                    <div class="pm-comment-text">
                        <strong>${username}</strong> ${escapeHtml(text)}
                        <div style="font-size:10px; color:var(--text-secondary); margin-top:4px;">Just now</div>
                    </div>
                `;
                commentsContainer.prepend(cDiv);
                input.value = '';
                document.getElementById('pm-post-btn').classList.remove('active');
            }

            // Also update the comment count on feed if exists
            const gridPost = document.querySelector(`[data-post-id="${currentPmPostId}"]`);
            if (gridPost) {
                const commentCountEl = gridPost.querySelectorAll('span')[1]; // usually the second span in grid-hover
                if (commentCountEl) {
                    const currentCount = parseInt(commentCountEl.textContent.trim()) || 0;
                    commentCountEl.innerHTML = `<i class="fa-solid fa-comment"></i> ${currentCount + 1}`;
                }
            }
        } catch (err) {
            console.error('Comment error:', err);
        }
    };

    // Attach listeners to grid items and feed media (Event Delegation)
    document.addEventListener('click', (e) => {
        // Post Modal Trigger: Grid items (Profile/Explore/Search)
        const gridItem = e.target.closest('.grid-item, .explore-item');
        if (gridItem) {
            const postId = gridItem.dataset.postId;
            if (postId) {
                openPostModal(postId);
            }
            return;
        }

        // Post Modal Trigger: Feed media
        const postMedia = e.target.closest('.post-media');
        if (postMedia) {
            const article = postMedia.closest('article');
            if (article && article.id.startsWith('post-')) {
                const postId = article.id.split('-')[1];
                openPostModal(postId);
            }
            return;
        }

        // Like Button (Delegated)
        const likeBtn = e.target.closest('.like-btn');
        if (likeBtn) {
            e.preventDefault();
            const postId = likeBtn.id.split('-').pop();
            handleLike(postId, likeBtn);
            return;
        }

        // Bookmark Button (Delegated)
        const bookmarkBtn = e.target.closest('.action-btn i.fa-bookmark')?.parentElement;
        if (bookmarkBtn) {
            e.preventDefault();
            toggleBookmark(bookmarkBtn);
            return;
        }
        
        // Follow Buttons (Delegated)
        const followBtn = e.target.closest('.btn-follow-ajax');
        if (followBtn) {
            e.preventDefault();
            const userId = followBtn.dataset.userId;
            if (userId) handleFollow(userId, followBtn);
            return;
        }
    });

    // ─── LIKE ANIMATION ──────────────────────────────────────────────
    document.addEventListener('dblclick', (e) => {
        const img = e.target.closest('.post-media img');
        if (img) {
            const article = img.closest('article');
            if (article && article.id.startsWith('post-')) {
                const postId = article.id.split('-')[1];
                quickLike(postId, img);
            }
        }
    });

    window.handleLike = async function(postId, btn) {
        try {
            const response = await fetch(`/post/${postId}/like`, { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await response.json();
            
            // Backend returns {status: 'liked'/'unliked', like_count: N}
            const icon = btn.querySelector('i');
            const countEl = document.getElementById(`likes-count-${postId}`);
            
            if (data.status === 'liked') {
                btn.classList.add('liked');
                icon.className = 'fa-solid fa-heart';
                btn.style.transform = 'scale(1.2)';
                setTimeout(() => btn.style.transform = '', 200);
            } else if (data.status === 'unliked') {
                btn.classList.remove('liked');
                icon.className = 'fa-regular fa-heart';
            }
            
            if (countEl && data.like_count !== undefined) {
                countEl.textContent = `${data.like_count} like${data.like_count !== 1 ? 's' : ''}`;
            }

            // Sync with modal if open
            if (window.currentPmPostId == postId || (typeof currentPmPostId !== 'undefined' && currentPmPostId == postId)) {
                const modalIcon = document.getElementById('pm-like-icon');
                const modalCount = document.getElementById('pm-likes-count');
                if (modalIcon) modalIcon.className = data.status === 'liked' ? 'fa-solid fa-heart active' : 'fa-regular fa-heart';
                if (modalCount && data.like_count !== undefined) modalCount.textContent = data.like_count;
            }
        } catch (err) { console.error('Like failed:', err); }
    };

    // Like listener removed here (now delegated above)

    window.quickLike = function(id, imgEl) {
        const heart = document.createElement('div');
        heart.innerHTML = '<i class="fa-solid fa-heart" style="font-size:80px;color:white;opacity:0.9;"></i>';
        heart.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);pointer-events:none;animation:heartPop 0.8s ease forwards;z-index:10;';
        imgEl.parentElement.style.position = 'relative';
        imgEl.parentElement.appendChild(heart);
        setTimeout(() => heart.remove(), 800);
        
        const likeBtn = document.getElementById(`like-btn-${id}`);
        if (likeBtn && !likeBtn.classList.contains('liked')) {
            handleLike(id, likeBtn);
        }
    };

    // ─── COMMENT AJAX ────────────────────────────────────────────────
    // Comment listener (Delegated)
    document.addEventListener('submit', async function(e) {
        const form = e.target.closest('.post-add-comment');
        if (form) {
            e.preventDefault();
            const input = form.querySelector('.comment-input');
            const text = input.value.trim();
            if (!text) return;

            const postId = form.action.split('/').slice(-2, -1)[0];
            const btn = form.querySelector('.comment-post-btn');
            if (btn) {
                btn.disabled = true;
                btn.style.opacity = '0.5';
            }

            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: new URLSearchParams({ 'text': text })
                });
                const data = await response.json();
                if (data.status === 'success') {
                    appendCommentToPost(postId, data.comment);
                    input.value = '';
                }
            } catch (err) { console.error('Comment failed:', err); }
            
            if (btn) {
                btn.disabled = false;
                btn.style.opacity = '';
            }
        }
    });
    function appendCommentToPost(postId, comment) {
        const container = document.getElementById(`comments-${postId}`);
        if (!container) return;
        const div = document.createElement('div');
        div.className = 'comment-row';
        div.innerHTML = `
            <span class="comment-username">${comment.username}</span>
            <span class="comment-text">${escapeHtml(comment.text)}</span>
            <button class="comment-like-btn"><i class="fa-regular fa-heart"></i></button>
        `;
        container.prepend(div);
        // Update "View all" count if it exists
        const viewAllBtn = document.querySelector(`#post-${postId} .post-view-comments`);
        if (viewAllBtn) {
            const countMatch = viewAllBtn.textContent.match(/\d+/);
            if (countMatch) {
                const newCount = parseInt(countMatch[0]) + 1;
                viewAllBtn.textContent = `View all ${newCount} comments`;
            }
        }
    }

    // ─── FEED HELPERS ───────────────────────────────────────────────
    window.togglePostMenu = function(id) {
        const m = document.getElementById('menu-' + id);
        m.style.display = m.style.display === 'none' ? 'block' : 'none';
    };
    window.copyLink = function(id) {
        navigator.clipboard.writeText(window.location.origin + '/post/' + id);
        alert('Link copied!');
    };
    window.confirmDelete = function(id) {
        if (confirm('Delete this post?')) window.location.href = '/post/' + id + '/delete';
    };
    window.focusComment = function(id) {
        const el = document.getElementById(id);
        if (el) { el.focus(); el.scrollIntoView({behavior:'smooth', block:'center'}); }
    };
    window.sharePost = function(username, caption) {
        if (navigator.share) {
            navigator.share({title: username + ' on CivicConnect', text: caption, url: window.location.href});
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert('Link copied to clipboard!');
        }
    };
    window.toggleBookmark = function(btn) {
        btn.classList.toggle('bookmarked');
        const icon = btn.querySelector('i');
        icon.classList.toggle('fa-regular');
        icon.classList.toggle('fa-solid');
    };
    window.toggleComments = function(id) {
        document.getElementById('comments-' + id).classList.toggle('expanded');
    };
    window.expandCaption = function(id, full) {
        document.getElementById('cap-' + id).textContent = full;
        event.target.style.display = 'none';
    };

    // ─── FOLLOW AJAX ────────────────────────────────────────────────
    window.handleFollow = async function(username, btn) {
        const isProfileBtn = btn.classList.contains('profile-edit-btn');
        const isFollowing = btn.classList.contains('following') || btn.textContent.includes('Following');
        const action = isFollowing ? 'unfollow' : 'follow';
        
        try {
            const response = await fetch(`/${action}/${username}`, { method: 'POST' });
            const data = await response.json();
            if (data.status === 'followed' || data.status === 'unfollowed' || data.status === 'success') {
                const following = data.is_following || data.status === 'followed';
                if (following) {
                    btn.textContent = isProfileBtn ? 'Following' : 'Following';
                    btn.classList.add('following');
                } else {
                    btn.textContent = isProfileBtn ? 'Follow' : 'Follow';
                    btn.classList.remove('following');
                }
                
                // Update post detail modal if it belongs to this user
                if (currentPmPostId) {
                    const modalUsername = document.getElementById('pm-username')?.textContent;
                    if (modalUsername === username) {
                        const followLink = document.querySelector('.pm-follow-link');
                        if (followLink) {
                            followLink.textContent = following ? '• Following' : '• Follow';
                            followLink.classList.toggle('following', following);
                        }
                    }
                }

                // Update profile numbers if we are on the profile page
                const followersCountEl = document.getElementById('followers-count');
                if (followersCountEl && data.follower_count !== undefined) {
                    followersCountEl.textContent = data.follower_count;
                }
            }
        } catch (err) { console.error('Follow failed:', err); }
    };

    document.querySelectorAll('.panel-follow-btn, .profile-edit-btn:not(.my-own)').forEach(btn => {
        btn.addEventListener('click', function(e) {
            const userId = this.dataset.userId;
            if (userId) handleFollow(userId, this);
        });
    });

    // ─── STORY VIEWER LOGIC ──────────────────────────────────────────
    let allStories = [];
    let currentStoryIdx = 0;

    window.openStoryViewer = async function(userId) {
        try {
            const response = await fetch(`/stories/${userId}`);
            const data = await response.json();
            if (data.status === 'success' && data.stories.length > 0) {
                allStories = data.stories;
                currentStoryIdx = 0;
                showStory(0);
                document.getElementById('story-viewer').style.display = 'flex';
                document.body.style.overflow = 'hidden';
            }
        } catch (err) { console.error('Stories fetch failed:', err); }
    };

    function showStory(idx) {
        const s = allStories[idx];
        const container = document.getElementById('sv-media');
        const avatar = document.getElementById('sv-avatar');
        const username = document.getElementById('sv-username');
        const time = document.getElementById('sv-time');

        avatar.src = s.user_avatar;
        username.textContent = s.username;
        time.textContent = s.created_at;

        container.innerHTML = s.is_video 
            ? `<video src="${s.media_url}" autoplay playsinline></video>`
            : `<img src="${s.media_url}" alt="">`;

        // Progress segments
        const progContainer = document.querySelector('.story-progress-container');
        progContainer.innerHTML = allStories.map((_, i) => 
            `<div class="story-prog-bar"><div class="story-prog-inner" style="width: ${i < idx ? '100%' : (i === idx ? '0%' : '0%')}"></div></div>`
        ).join('');

        // Animate current segment
        setTimeout(() => {
            const currentBar = progContainer.querySelectorAll('.story-prog-inner')[idx];
            if (currentBar) currentBar.style.width = '100%';
        }, 50);

        // Auto next?
        clearTimeout(window.storyTimeout);
        window.storyTimeout = setTimeout(() => {
            if (currentStoryIdx < allStories.length - 1) nextStory();
            else closeStoryViewer();
        }, 5000);
    }

    window.nextStory = function() {
        if (currentStoryIdx < allStories.length - 1) {
            currentStoryIdx++;
            showStory(currentStoryIdx);
        } else {
            closeStoryViewer();
        }
    };

    window.prevStory = function() {
        if (currentStoryIdx > 0) {
            currentStoryIdx--;
            showStory(currentStoryIdx);
        }
    };

    window.closeStoryViewer = function() {
        document.getElementById('story-viewer').style.display = 'none';
        document.body.style.overflow = '';
        const media = document.getElementById('sv-media');
        media.innerHTML = '';
        clearTimeout(window.storyTimeout);
    };

    document.querySelectorAll('.story-item:not(.story-add)').forEach(item => {
        item.addEventListener('click', function() {
            const userId = this.dataset.userId;
            if (userId) openStoryViewer(userId);
        });
    });

    // ─── PROFILE HELPERS ───────────────────────────────────────────
    window.switchTab = function(tab) {
        ['posts','reels','saved','tagged'].forEach(t => {
            const grid = document.getElementById('grid-' + t);
            const btn = document.getElementById('tab-' + t);
            if (grid) grid.style.display = t === tab ? 'grid' : 'none';
            if (btn) btn.classList.toggle('active', t === tab);
        });
    };

    const settingsBtn = document.getElementById('profile-settings-btn');
    if (settingsBtn) {
        settingsBtn.addEventListener('click', () => {
            document.getElementById('settings-modal').style.display = 'flex';
            document.getElementById('settings-overlay').style.display = 'block';
        });
    }

    window.closeSettings = function() {
        const modal = document.getElementById('settings-modal');
        const overlay = document.getElementById('settings-overlay');
        if (modal) modal.style.display = 'none';
        if (overlay) overlay.style.display = 'none';
    };

    // ─── NOTIFICATION ITEMS ──────────────────────────────────────────
    document.querySelectorAll('.notif-row').forEach(row => {
        row.addEventListener('click', () => {
            row.style.background = 'transparent';
            const dot = row.querySelector('.notif-unread-dot');
            if (dot) dot.remove();
        });
    });

});

// ─── Open Chat (Messages) ────────────────────────────────────────────
function openChat(userId, userName) {
    const chatWindow = document.getElementById('active-chat');
    const welcome = document.getElementById('chat-welcome');
    if (welcome) welcome.style.display = 'none';
    if (chatWindow) {
        chatWindow.style.display = 'flex';
        const nameEl = chatWindow.querySelector('.chat-header-name');
        if (nameEl) nameEl.textContent = userName || 'User';
    }
    // Mark active
    document.querySelectorAll('.msg-user-row').forEach(r => r.classList.remove('active'));
    event?.currentTarget?.classList.add('active');
}
