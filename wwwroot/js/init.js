/*
 * Copyright (c) 2021 Frenify
 * Author: Frenify
 * This file is made for CURRENT TEMPLATE
 *
 * Bu site için uyarlandı:
 *  - Renk paneli (colorScheme), yorum slaytı (testimonial) ve blog "Load More" kaldırıldı.
 *  - İletişim formu PHP yerine ASP.NET Core'daki POST /contact adresine gönderiliyor.
 *  - Sol menü genişliği tarayıcıda hatırlanıyor.
*/

// Tablet/telefonda üst menü sabit (fixed): bölüme kaydırırken başlık menünün altında kalmasın.
window.fnHeaderOffset = function(){
	var bar = document.querySelector('.rewall_fn_mobilemenu_wrap .logo_hamb');
	return bar && bar.offsetParent !== null ? bar.offsetHeight : 0;
};


(function($){
  "use strict";


	var Rewall = {

		root: $(':root'),

		init: function(){
			/* Set background image from data attribute */
			Rewall.BgImg();

			/* Change image into SVG */
			Rewall.imgToSVG();

			/* Navigation Resize */
			Rewall.navigation__resize();

			/* Navigation Closer */
			Rewall.navigation__closer();

			/* Smooth Scroll to next section */
			Rewall.scrollToNextSection();

			/* Parallax Effect for about shortcode */
			Rewall.about__parallax();

			/* Tabs */
			Rewall.tabs();

			/* Progress Bar */
			Rewall.progress();

			/* Isotope Masonry */
			Rewall.isotope();

			/* Contact Form */
			Rewall.contactForm();

			/* Moving Placeholder for Contact Form */
			Rewall.movingPlaceholder();

			/* cv button hover */
			Rewall.cvHover();

			/* magnific popup */
			Rewall.magnific();

			/* wow effect for the whole site */
			Rewall.wow();

			/* scroll to anchor */
			Rewall.scrollToAnchor();

			/* mobile menu opener with hamburger */
			Rewall.mobileMenuOpener();

			/* text color on main color (black or white, depending on brightness) */
			Rewall.setTextColor(Rewall.root.css('--main-color').trim(), '--text-color-for-main-bg');
		},

		mobileMenuOpener: function(){
			var hamburger		= $('.rewall_fn_mobilemenu_wrap .hamburger');
			var menupart		= $('.rewall_fn_mobilemenu_wrap .mobilemenu');
			var toggle = function(){
				if(hamburger.hasClass('is-active')){
					hamburger.removeClass('is-active');
					menupart.removeClass('opened').slideUp(500);
				}else{
					hamburger.addClass('is-active');
					menupart.addClass('opened').slideDown(500);
				}
			};
			hamburger.on('click',function(){ toggle(); return false; })
				.on('keydown',function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggle(); } });
			// close after choosing a section
			menupart.find('a').on('click',function(){ if(hamburger.hasClass('is-active')){ toggle(); } });
		},

		setTextColor: function(color,textColor){
			if(!/^#[0-9a-f]{6}$/i.test(color)){ return; }
			if (Rewall.returnLuma(color) < 60) {
				Rewall.root.css(textColor,'#fff');
			}else{
				Rewall.root.css(textColor,'#000');
			}
		},

		returnLuma: function(hex){
			var c 		= hex.substring(1);		// strip #
			var rgb 	= parseInt(c, 16);		// convert rrggbb to decimal
			var r 		= (rgb >> 16) & 0xff;	// extract red
			var g 		= (rgb >>  8) & 0xff;	// extract green
			var b 		= (rgb >>  0) & 0xff;	// extract blue
			return 0.2126 * r + 0.7152 * g + 0.0722 * b; // per ITU-R BT.709
		},

		scrollToAnchor: function(){
			$('.main_button a').on('click',function(){
				var element = $(this);
				if($(element.attr('href')).length){
					$("html, body").animate({ scrollTop: $(element.attr('href')).offset().top - window.fnHeaderOffset()}, 1000);
				}
			});
		},

		wow: function(){
			new WOW({
				callback: function(box){
					$(box).addClass('done');
				}
			}).init();
		},

		magnific: function(){
			$('.gallery_zoom').each(function() {
				var zoom 			= $(this);
				var galleryItems 	= Rewall.magnificItems(zoom);
				zoom.magnificPopup({
					gallery: {
					  enabled: true,
					  tPrev: 'Önceki',
					  tNext: 'Sonraki',
					  tCounter: '%curr% / %total%'
					},
					tClose: 'Kapat (Esc)',
					tLoading: 'Yükleniyor...',
					removalDelay: 300,
					mainClass: 'mfp-fade',
					items: galleryItems,
				});
			});
		},

		magnificItems: function(zoom){
			var GalleryItems = [];
			zoom.find('.zoom').each(function(){
				var element = $(this),
					src 	= element.attr('href'),
					title 	= element.attr('data-title');

				if(!title || typeof (title) === 'undefined'){title = '';}

				GalleryItems.push({ src: src, type: 'image', title: title });
			});

			GalleryItems = GalleryItems.reduce(function(previous, current) {
				var object = previous.filter(object => object.src === current.src && object.title === current.title);
				if (object.length === 0) {
					previous.push(current);
				}
				return previous;
			}, []);

			return GalleryItems;
		},

		cvHover: function(){
			$('.fn_cs_cv_btn a').on('mouseenter',function(){
				$(this).closest('.fn_cs_cv_btn').addClass('hovered');
			}).on('mouseleave', function(){
				$(this).closest('.fn_cs_cv_btn').removeClass('hovered');
			});
		},

		movingPlaceholder: function(){
			$('.rewall_fn_contact .input_wrapper').each(function(){
				var e		= $(this);
				var input 	= e.find('input, textarea');
				if(input.val() === ''){e.removeClass('active');}
				input.on('focus', function() {
				  	e.addClass('active');
				}).on('blur',function() {
					if(input.val() === ''){e.removeClass('active');}
				});
			});
		},

		/* İletişim formu: ASP.NET Core ContactController'a (POST /contact) gönderir. */
		contactForm: function(){
			var form		= $('.rewall_fn_contact .contact_form');
			var button		= $('#send_message');
			var spanSuccess	= form.find('.success');
			var buttonText	= button.text();

			var clearErrors = function(){
				form.find('.fn_field_error').text('');
				form.find('.input_wrapper').removeClass('has_error');
			};
			var showErrors = function(errors){
				$.each(errors || {}, function(field, messages){
					var slot = form.find('.fn_field_error[data-for="' + field + '"]');
					slot.text(messages.join(' '));
					slot.prev('.input_wrapper').addClass('has_error');
				});
			};
			var showMessage = function(text, ok){
				spanSuccess.stop(true, true).empty()
					.append($('<span>').addClass(ok ? 'contact_success' : 'contact_error').text(text))
					.slideDown(500).delay(ok ? 5000 : 4000).slideUp(500);
			};

			var send = function(){
				var name 	= $.trim($('#name').val());
				var email 	= $.trim($('#email').val());
				var message = $.trim($('#message').val());

				clearErrors();
				if(name === '' || email === '' || message === ''){
					$('.empty_notice').stop(true, true).slideDown(500).delay(2000).slideUp(500);
					return;
				}

				button.addClass('is_sending').text('Gönderiliyor...');

				$.ajax({
					url: form.attr('action'),
					type: 'POST',
					data: form.serialize(),   // anti-forgery token ve honeypot dahil
					dataType: 'json'
				}).done(function(data){
					form[0].reset();
					form.find('.input_wrapper').removeClass('active');
					showMessage(data.message || 'Mesajınız gönderildi.', true);
				}).fail(function(xhr){
					var data = xhr.responseJSON || {};
					showErrors(data.errors);
					showMessage(data.message || 'Mesaj gönderilemedi. Lütfen tekrar deneyin.', false);
				}).always(function(){
					button.removeClass('is_sending').text(buttonText);
				});
			};

			button.on('click', function(){ send(); return false; });
			form.on('submit', function(){ send(); return false; });
		},

		tabs: function(){
			$('.fn_cs_tabs .tab_header a').off().on('click',function(){
				var e 			= $(this);
				var li			= e.parent();
				var tabs		= e.closest('.fn_cs_tabs');
				if(li.hasClass('active')){
					return false;
				}else{
					li.siblings().removeClass('active');
					tabs.find('.tab_content').children().removeClass('active');
					li.addClass('active');
					$(e.attr('href')).addClass('active');
					Rewall.recallProgress(tabs);
				}
				return false;
			});
		},

		isotope: function(){
			var masonry = $('.fn__masonry');
			if($().isotope){
				masonry.each(function(){
					$(this).isotope({
						itemSelector: '.masonry_in',
						masonry: {}
					});
				});
			}
		},

		progress: function(){
			$('.fn_cs_progress_bar').each(function() {
				var pWrap 	= $(this);
				pWrap.waypoint({handler: function(){Rewall.progressF(pWrap);},offset:'90%'});
			});
		},

		progressF: function(container){
			container.find('.progress_item').each(function(i) {
				var progress 	= $(this);
				var pValue 		= parseInt(progress.data('value'));
				var percent 	= progress.find('.progress_percent');
				var pBar 		= progress.find('.progress_bg');
				pBar.css({width:pValue+'%'});
				setTimeout(function(){
					progress.addClass('open');
					percent.html(pValue+'%').css({right:(100 - pValue)+ '%'});
				},(i*500));
			});
		},

		recallProgress: function(tabs){
			tabs.find('.progress_bg').css({width:'0%'});
			tabs.find('.progress_percent').html('').css({right:'100%'});
			tabs.find('.progress_item').removeClass('open');
			Rewall.progress();
		},

		about__parallax: function(){
			$('#scene').parallax();
		},

		scrollToNextSection: function(){
			var DELAY = 300, clicks = 0, timer = null, arrowAnimationTime = 300, scrollAnimationTime = 700;

			$(".fn__next_section a").on("click", function(){
				var btn			= $(this);
				var section		= btn.closest('.fn__next_section');
				var topOffset	= 0;
				clicks++;

				if(clicks === 1) {
					timer = setTimeout(function() {
						topOffset = section.next().offset().top;
						$("html, body").animate({ scrollTop: topOffset-40-window.fnHeaderOffset()}, scrollAnimationTime);
						clicks = 0;
					}, DELAY);
					return false;
				} else {
					clearTimeout(timer);
					section.addClass('reverse');
					setTimeout(function() {
						section.removeClass('reverse');
					}, scrollAnimationTime + arrowAnimationTime);
					setTimeout(function() {
						topOffset = section.prev().offset().top;
						$("html, body").animate({ scrollTop: topOffset-40-window.fnHeaderOffset()}, scrollAnimationTime);
					}, arrowAnimationTime);
					clicks = 0;
					return false;
				}
			}).on("dblclick", function(e){
				e.preventDefault();
			});
		},

		navigation__closer: function(){
			var wrapper		= $('.rewall_fn_wrapper_all');
			$('.rewall_fn_sidebar .nav__button').off().on('click',function(){
				wrapper.toggleClass('sidebar-closed');
				setTimeout(function(){
					Rewall.isotope();
				},500);
				return false;
			});
		},

		navigation__resize: function(){
			var isResizing 	= false;

			var sidebar		= $('.rewall_fn_sidebar'),
				content 	= $('.rewall_fn_content'),
				handle 		= sidebar.find('.nav_line'),
				max			= sidebar.data('max'),
				min			= sidebar.data('min'),
				body 		= $('body'),
				indicator	= sidebar.find('.width_indicator'),
				storageKey	= 'rewall-sidebar-width';

			var apply = function(width){
				sidebar.css('width', width);
				content.css('padding-left', width);
				indicator.html(width+'px');
			};

			// last width chosen by the visitor
			var saved = parseInt(window.localStorage && localStorage.getItem(storageKey), 10);
			if(saved >= min && saved <= max && window.innerWidth > 1040){ apply(saved); }

			handle.on('mousedown', function () {
				isResizing 	= true;
				body.addClass('sidebar-resize');
			});

			$(document).on('mousemove', function (e) {
				var x = e.clientX;
				if (!isResizing || x > max || x < min){return;}
				apply(x);
			}).on('mouseup', function () {
				if(!isResizing){ return; }
				isResizing = false;
				body.removeClass('sidebar-resize');
				try { localStorage.setItem(storageKey, String(Math.round(sidebar.outerWidth()))); } catch(err) {}
				Rewall.isotope();
			});
		},

		imgToSVG: function(){
			$('img.fn__svg').each(function(){
				var img 		= $(this);
				var imgClass	= img.attr('class');
				var imgURL		= img.attr('src');

				$.get(imgURL, function(data) {
					var svg 	= $(data).find('svg');
					if(typeof imgClass !== 'undefined') {
						svg 	= svg.attr('class', imgClass+' replaced-svg');
					}
					svg.attr('aria-hidden', 'true');
					img.replaceWith(svg);
				}, 'xml');
			});
		},

	  	BgImg: function(){
			$('*[data-bg-img], *[data-fn-bg-img]').each(function(){
				var element = $(this);
				var attrBg	= element.attr('data-bg-img') || element.attr('data-fn-bg-img');
				if(attrBg){
					element.css({backgroundImage:'url("'+attrBg+'")'});
				}
			});
		},
  	};


	$(document).ready(function(){
		Rewall.init();
	});

	$(window).on('resize',function(){
		Rewall.isotope();
	});

	$(window).on('load',function(){
		setTimeout(function(){
			Rewall.isotope();
		},10);
	});

})(jQuery);

jQuery('.anchor_nav').onePageNav();
