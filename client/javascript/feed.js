(function () {
	function formatName(post) {
		var first = post.first_name || '';
		var last = post.last_name || '';
		var name = (first + ' ' + last).trim();
		return name || 'User';
	}

	function renderPost(post, prepend) {
		var containerList = document.getElementsByClassName('allpost');
		if (!containerList || !containerList[0]) return;
		var container = containerList[0];

		var div = document.createElement('div');
		div.className = 'mainpost';

		var div1 = document.createElement('div');
		div1.className = 'userimg';
		var img = document.createElement('img');
		img.src = '../images/profile/upload.png';
		if (post.profile_image) {
			img.src = (window.API_BASE || '') + post.profile_image;
		}
		div1.appendChild(img);
		div.appendChild(div1);

		var div2 = document.createElement('div');
		div2.className = 'username';
		var para = document.createElement('p');
		para.className = 'name';
		para.appendChild(document.createTextNode(formatName(post)));
		div2.appendChild(para);
		div.appendChild(div2);

		var para1 = document.createElement('p');
		para1.className = 'time';
		var timeTxt = (post.created_at || '').toString();
		para1.appendChild(document.createTextNode(timeTxt));
		div.appendChild(para1);

		var para2 = document.createElement('p');
		para2.className = 'quotes';
		para2.appendChild(document.createTextNode(post.content || ''));
		div.appendChild(para2);

		var div3 = document.createElement('div');
		div3.className = 'post';
		var img1 = document.createElement('img');
		img1.className = 'postimg';
		if (post.image) img1.src = (window.API_BASE || '') + post.image;
		div3.appendChild(img1);
		div.appendChild(div3);

		var div4 = document.createElement('div');
		div4.className = 'likedislike';
		var para3 = document.createElement('p');
		para3.className = 'like';
		var span1 = document.createElement('span');
		span1.className = 'nooflike';
		span1.textContent = String(post.likes || 0) + ' ';
		para3.appendChild(span1);
		para3.appendChild(document.createTextNode(' likes \u00a0 '));
		var span2 = document.createElement('span');
		span2.className = 'noofdislike';
		span2.textContent = String(post.dislikes || 0) + ' ';
		para3.appendChild(span2);
		para3.appendChild(document.createTextNode(' dislikes'));
		div4.appendChild(para3);

		var para4 = document.createElement('p');
		para4.className = 'likedisbttn';
		var span3 = document.createElement('span');
		span3.className = 'fa fa-thumbs-up';
		var span4 = document.createElement('span');
		span4.className = 'fa fa-thumbs-down';

		span3.addEventListener('click', async function () {
			try { await window.API.react(post.id, 'like'); span1.textContent = (parseInt(span1.textContent) + 1) + ' '; } catch (e) { alert('Failed: ' + e.message); }
		});
		span4.addEventListener('click', async function () {
			try { await window.API.react(post.id, 'dislike'); span2.textContent = (parseInt(span2.textContent) + 1) + ' '; } catch (e) { alert('Failed: ' + e.message); }
		});

		para4.appendChild(span3);
		para4.appendChild(span4);
		div4.appendChild(para4);
		div.appendChild(div4);

		if (prepend) container.insertBefore(div, container.firstChild);
		else container.appendChild(div);
	}

	async function loadFeed() {
		try {
			var posts = await window.API.posts();
			for (var i = 0; i < posts.length; i++) renderPost(posts[i], false);
		} catch (e) {
			console.warn('Failed to load feed', e);
		}
	}

	document.addEventListener('DOMContentLoaded', async function () {
		if (!window.API) return;
		try { await window.API.me(); } catch (_) { try { window.location.href = '../index.html'; } catch (e) { window.location.href = './index.html'; } return; }

		// Override post action to create server-side post
		window.mypost = async function () {
			var pararec = document.getElementById('mypara');
			var content = pararec ? pararec.value : '';
			var fileInput = document.getElementById('chooseimg');
			var file = (fileInput && fileInput.files && fileInput.files[0]) ? fileInput.files[0] : null;
			try {
				var newPost = await window.API.createPost(content, file);
				if (pararec) pararec.value = '';
				var preview = document.getElementById('load2');
				if (preview) preview.src = '';
				renderPost(newPost, true);
			} catch (e) {
				alert('Failed to post: ' + e.message);
			}
		};

		loadFeed();
	});
})();


