(function($){
  "use strict";

  var Rewall = {
    root: $(':root'),

    init: function(){
      this.BgImg();
      this.imgToSVG();
      this.navigationCloser();
      this.mobileMenuOpener();
      this.colorScheme();
      this.contactForm();
      this.movingPlaceholder();
      this.magnific();
      this.tabs();
      this.isotope();
      this.testimonial();
      this.aboutParallax();
      this.scrollToAnchor();
      this.scrollToNextSection();
      this.wow();
    },

    mobileMenuOpener: function(){
      var hamburger = $('.rewall_fn_mobilemenu_wrap .hamburger');
      var menupart = $('.rewall_fn_mobilemenu_wrap .mobilemenu');
      hamburger.off('click').on('click', function(){
        var element = $(this);
        var opened = element.hasClass('is-active');
        element.toggleClass('is-active', !opened);
        menupart.toggleClass('opened', !opened).stop(true, true)[opened ? 'slideUp' : 'slideDown'](500);
        return false;
      });
      menupart.find('a').off('click').on('click', function(){
        hamburger.removeClass('is-active');
        menupart.removeClass('opened').slideUp(500);
      });
    },

    colorScheme: function(){
      var scheme = $('.rewall_fn_color_scheme');
      var button = scheme.find('a[data-color]');
      var mainColor = '--main-color';
      var textColor = '--text-color-for-main-bg';
      var activeColor = this.root.css(mainColor).replace(/\s+/g, '');
      button.each(function(){
        $(this).css('backgroundColor', $(this).attr('data-color'));
      });
      button.off('click').on('click', function(){
        var color = $(this).attr('data-color').replace(/\s+/g, '');
        button.removeClass('active');
        $(this).addClass('active');
        Rewall.root.css(mainColor, color);
        activeColor = color;
        Rewall.setTextColor(color, textColor);
        return false;
      });
      scheme.find('.opener').off('click').on('click', function(e){
        e.preventDefault();
        e.stopPropagation();
        scheme.addClass('opened');
      });
      scheme.find('.closer').off('click').on('click', function(e){
        e.preventDefault();
        e.stopPropagation();
        scheme.removeClass('opened');
      });
      scheme.find('.color_box').on('click', function(e){ e.stopPropagation(); });
      $('body').on('click.colorScheme', function(){ scheme.removeClass('opened'); });
      this.setTextColor(activeColor, textColor);
    },

    setTextColor: function(color, textColor){
      this.root.css(textColor, this.returnLuma(color) < 60 ? '#fff' : '#000');
    },

    returnLuma: function(hex){
      var rgb = parseInt(hex.substring(1), 16);
      return 0.2126 * ((rgb >> 16) & 255) + 0.7152 * ((rgb >> 8) & 255) + 0.0722 * (rgb & 255);
    },

    contactForm: function(){
      $('#send_message').off('click').on('click', function(){
        var form = $('.rewall_fn_contact .contact_form');
        var success = form.find('.success');
        if ($('#name').val() === '' || $('#email').val() === '' || $('#message').val() === '') {
          $('.empty_notice').stop(true, true).slideDown(500).delay(2000).slideUp(500);
          return false;
        }
        success.empty();
        $.post(form.attr('action'), form.serialize(), function(data){
          success.append("<span class='contact_success'>" + data.message + "</span>");
          success.slideDown(500).delay(4000).slideUp(500);
          form[0].reset();
        }).fail(function(xhr){
          var message = xhr.responseJSON && xhr.responseJSON.message ? xhr.responseJSON.message : 'Mesaj gönderilemedi. Lütfen tekrar deneyin.';
          success.append("<span class='contact_error'>" + message + "</span>");
          success.slideDown(500).delay(3000).slideUp(500);
        });
        return false;
      });
    },

    movingPlaceholder: function(){
      $('.rewall_fn_contact .input_wrapper').each(function(){
        var wrapper = $(this);
        var input = wrapper.find('input, textarea');
        input.on('focus', function(){ wrapper.addClass('active'); }).on('blur', function(){
          if ($(this).val() === '') wrapper.removeClass('active');
        });
      });
    },

    magnific: function(){
      if (!$.fn.magnificPopup) return;
      $('.gallery_zoom').each(function(){
        var gallery = $(this);
        gallery.magnificPopup({
          delegate: '.zoom',
          gallery: { enabled: true },
          removalDelay: 300,
          mainClass: 'mfp-fade',
          items: Rewall.magnificItems(gallery)
        });
        gallery.find('.project_link').off('click.magnific').on('click.magnific', function(e){ e.stopPropagation(); });
      });
    },

    magnificItems: function(gallery){
      var items = [];
      gallery.find('.zoom').each(function(){
        items.push({ src: $(this).attr('href'), type: 'image', title: $(this).attr('data-title') || '' });
      });
      return items;
    },

    tabs: function(){
      $('.fn_cs_tabs .tab_header a').off('click').on('click', function(){
        var link = $(this);
        var tabs = link.closest('.fn_cs_tabs');
        link.parent().addClass('active').siblings().removeClass('active');
        tabs.find('.tab_content').children().removeClass('active');
        $(link.attr('href')).addClass('active');
        Rewall.isotope();
        return false;
      });
    },

    isotope: function(){
      if (!$.fn.isotope) return;
      $('.fn__masonry').each(function(){ $(this).isotope({ itemSelector: '.masonry_in', masonry: {} }); });
    },

    testimonial: function(){
      if (!$.fn.owlCarousel) return;
      $('.fn_cs_testimonials .owl-carousel').each(function(){ $(this).owlCarousel({ autoplay: true, autoplayTimeout: 7000, smartSpeed: 1000, loop: true, margin: 10, nav: false, items: 1, dots: false }); });
    },

    aboutParallax: function(){
      if ($.fn.parallax) $('#scene').parallax();
    },

    scrollToAnchor: function(){
      $('.main_button a').off('click').on('click', function(){
        var target = $($(this).attr('href'));
        if (target.length) $('html, body').animate({ scrollTop: target.offset().top }, 1000);
        return false;
      });
    },

    scrollToNextSection: function(){
      $('.fn__next_section a').off('click').on('click', function(){
        var section = $(this).closest('.fn__next_section');
        var next = section.next();
        if (next.length) $('html, body').animate({ scrollTop: next.offset().top - 40 }, 700);
        return false;
      });
    },

    navigationCloser: function(){
      var wrapper = $('.rewall_fn_wrapper_all');
      $('.rewall_fn_sidebar .nav__button').off('click').on('click', function(){
        wrapper.toggleClass('sidebar-closed');
        Rewall.isotope();
        return false;
      });
    },

    imgToSVG: function(){
      $('img.fn__svg').each(function(){
        var image = $(this);
        $.get(image.attr('src'), function(data){
          var svg = $(data).find('svg');
          svg.attr('class', (image.attr('class') || '') + ' replaced-svg');
          image.replaceWith(svg);
        }, 'xml');
      });
    },

    BgImg: function(){
      $('[data-bg-img], [data-fn-bg-img]').each(function(){
        var element = $(this);
        var image = element.attr('data-bg-img') || element.attr('data-fn-bg-img');
        if (image) element.css('backgroundImage', 'url(' + image + ')');
      });
    },

    wow: function(){
      if (typeof WOW !== 'undefined') new WOW({ callback: function(box){ $(box).addClass('done'); } }).init();
    }
  };

  $(function(){ Rewall.init(); });
  $(window).on('resize', function(){ Rewall.isotope(); });
  $(window).on('load', function(){ Rewall.isotope(); });
})(jQuery);

jQuery('.anchor_nav').onePageNav();
