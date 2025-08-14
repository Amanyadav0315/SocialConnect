(function () {
	document.addEventListener('DOMContentLoaded', function () {
		try {
			var loginForm = document.querySelector('form.loginuser');
			if (loginForm) {
				loginForm.addEventListener('submit', async function (e) {
					e.preventDefault();
					var emailEl = document.getElementById('email');
					var passEl = document.getElementById('logpassword');
					var email = emailEl ? emailEl.value : '';
					var password = passEl ? passEl.value : '';
					try {
						await window.API.login(email, password);
						window.location.href = './login/home.html';
					} catch (err) {
						alert('Login failed: ' + err.message);
					}
				});
			}

			var joinBtn = document.getElementById('joinnowbttn');
			if (joinBtn) {
				joinBtn.addEventListener('click', async function (e) {
					e.preventDefault();
					var fname = (document.getElementById('fname') || {}).value || '';
					var lname = (document.getElementById('lname') || {}).value || '';
					var emailadd = (document.getElementById('emailadd') || {}).value || '';
					var pwd = (document.getElementById('pwd') || {}).value || '';
					var male = document.getElementById('male');
					var female = document.getElementById('female');
					var gender = (male && male.checked) ? 'Male' : (female && female.checked) ? 'Female' : '';
					var day = (document.getElementById('date') || {}).value || '';
					var monthSel = document.querySelector('select[name="month"]');
					var yearSel = document.querySelector('select[name="year"]');
					var month = monthSel ? monthSel.value : '';
					var year = yearSel ? yearSel.value : '';
					var birthday = (day && month && year) ? (year + '-' + month + '-' + day) : '';
					try {
						await window.API.register({ firstName: fname, lastName: lname, email: emailadd, password: pwd, gender: gender, birthday: birthday });
						window.location.href = './login/home.html';
					} catch (err) {
						alert('Registration failed: ' + err.message);
					}
				});
			}
		} catch (e) {
			console.error(e);
		}
	});
})();


