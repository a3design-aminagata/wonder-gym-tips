document.addEventListener("DOMContentLoaded", () => {
	// 1. Swiper（カルーセル）の初期化
	const carouselEl = document.querySelector(".mySwiper");
	if (carouselEl && typeof Swiper === "function") {
		const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
		const carousel = new Swiper(carouselEl, {
			loop: true,
			// 読み始めたら止め、端末で動きを減らしている時は手動でだけ送る。
			autoplay: motion.matches ? false : { delay: 3000, disableOnInteraction: true },
			pagination: { el: ".swiper-pagination", clickable: true },
			navigation: {
				nextEl: ".swiper-button-next",
				prevEl: ".swiper-button-prev",
			},
		});
		const normalSpeed = carousel.params.speed;
		const updateMotion = () => {
			carousel.params.speed = motion.matches ? 0 : normalSpeed;
			if (motion.matches) carousel.autoplay.stop();
		};
		updateMotion();
		motion.addEventListener("change", updateMotion);
		carouselEl.addEventListener("focusin", () => carousel.autoplay.stop());
	}

	// 2. モーダル（<dialog>）の開閉制御
	const dialog = document.getElementById("myDialog");
	const openBtn = document.getElementById("openModalBtn");
	const closeBtn = document.getElementById("closeModalBtn");

	if (dialog && openBtn && closeBtn) {
		openBtn.addEventListener("click", () => dialog.showModal());
		closeBtn.addEventListener("click", () => dialog.close());

		// 背景（暗くなっている部分）をクリックしても閉じられるようにする。
		// Escキーで閉じるのは <dialog> がもともと持っている動き
		dialog.addEventListener("click", (e) => {
			if (e.target === dialog) dialog.close();
		});
	}

	// =========================================
	// スマホ用ハンバーガーメニューの開閉制御
	// =========================================
	const hamburgerBtn = document.getElementById("hamburgerBtn");
	const mobileNav = document.getElementById("mobileNav");
	const mobileNavOverlay = document.getElementById("mobileNavOverlay");
	const closeMobileNavBtn = document.getElementById("closeMobileNavBtn");

	// 実務テクニック：PC用のメニュー(ulの中身)をコピーしてスマホ用メニューに入れる
	const globalNavUl = document.querySelector(".global-nav ul");
	const mobileNavList = document.getElementById("mobileNavList");
	if (globalNavUl && mobileNavList) {
		mobileNavList.innerHTML = globalNavUl.innerHTML;
	}

	if (hamburgerBtn && mobileNav && closeMobileNavBtn && mobileNavOverlay) {
		const mobileWidth = window.matchMedia("(max-width: 768px)");
		const closeMobileMenu = (restoreFocus = true) => {
			if (mobileNav.inert) return;
			if (restoreFocus) hamburgerBtn.focus();
			mobileNav.inert = true;
			hamburgerBtn.setAttribute("aria-expanded", "false");
			document.body.classList.remove("nav-open");
		};

		hamburgerBtn.addEventListener("click", () => {
			if (!mobileNav.inert) {
				closeMobileMenu();
				return;
			}
			mobileNav.inert = false;
			hamburgerBtn.setAttribute("aria-expanded", "true");
			document.body.classList.add("nav-open");
			closeMobileNavBtn.focus();
		});
		closeMobileNavBtn.addEventListener("click", () => closeMobileMenu());
		mobileNavOverlay.addEventListener("click", () => closeMobileMenu());
		mobileNav.addEventListener("keydown", (e) => {
			if (e.key === "Escape") {
				e.preventDefault();
				closeMobileMenu();
			}
			if (e.key === "Tab") {
				const controls = [closeMobileNavBtn, ...mobileNavList.querySelectorAll("a[href]")];
				const index = controls.indexOf(document.activeElement);
				const step = e.shiftKey ? -1 : 1;
				e.preventDefault();
				controls[(index + step + controls.length) % controls.length].focus();
			}
		});
		document.addEventListener("focusin", (e) => {
			if (e.target !== hamburgerBtn && !mobileNav.contains(e.target)) closeMobileMenu(false);
		});
		mobileWidth.addEventListener("change", (e) => {
			if (!e.matches) closeMobileMenu(false);
		});
	}

	// =========================================
	// 授業用ギミック：解説ハイライトの制御
	// =========================================
	const hintTargets = document.querySelectorAll(".hint-target");

	hintTargets.forEach((target) => {
		const title = target.getAttribute("data-hint-title");
		const desc = target.getAttribute("data-hint-desc");
		const pos = target.getAttribute("data-hint-pos") || "bottom";

		const popup = document.createElement("div");
		popup.className = `hint-popup pos-${pos}`;
		popup.innerHTML = `
			<span class="hint-popup-title">💡 ${title}</span>
			<span class="hint-popup-desc">${desc}</span>
		`;

		target.appendChild(popup);
	});

	const toggleHintBtn = document.getElementById("toggleHintBtn");
	const toggleHints = () => {
		const shown = document.body.classList.toggle("show-hints");
		toggleHintBtn?.setAttribute("aria-pressed", String(shown));
	};

	document.addEventListener("keydown", (e) => {
		if (e.defaultPrevented || e.isComposing || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
		const target = e.target;
		if (target instanceof HTMLElement &&
			(target.isContentEditable || target.closest("input, textarea, select"))) return;
		if (e.key.toLowerCase() === "z") toggleHints();
	});

	toggleHintBtn?.addEventListener("click", toggleHints);
});
