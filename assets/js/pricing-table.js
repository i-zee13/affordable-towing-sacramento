class PTPricingTableHandler extends elementorModules.frontend.handlers.Base {
  getDefaultSettings() {
    return {
      selectors: {
        switcher: '.pt-pricing-table-switcher',
        swiper: '.swiper'
      }
    };
  }

  getDefaultElements() {
    const selectors = this.getSettings('selectors');

    return {
      $switcher: this.$element.find(selectors.switcher),
      $swiperContainer: this.$element.find(selectors.swiper)
    }
  }

  switcher() {
    const elements = this.getDefaultElements();
    
    const switcher = elements.$switcher;

    jQuery(switcher).on('click', 'button:not(.is-active)', function () {
      jQuery(this).addClass('is-active').siblings().removeClass('is-active');
      jQuery(this).parents('.pt-pricing-tables').toggleClass('is-active');
    });
  }

  initSwiper() {
    const elementSettings = this.getElementSettings();
    const elements = this.getDefaultElements();
    const elementorBreakpoints = elementorFrontend.config.responsive.activeBreakpoints;

    const swiperOptions = {
      slidesPerView: elementSettings.cols,
      spaceBetween: 30,
      loop: 'yes' === elementSettings.loop,
      autoplay: 'yes' === elementSettings.autoplay,
      handleElementorBreakpoints: true,
      breakpoints: {
        0: {
          slidesPerView: 1
        },
        768: {
          slidesPerView: 2
        },
        1024: {
          slidesPerView: 2
        }
      }
    };

    swiperOptions.breakpoints = {};

    Object.keys(elementorBreakpoints).reverse().forEach((breakpointName) => {
      swiperOptions.breakpoints[elementorBreakpoints[breakpointName].value] = {
        slidesPerView: +elementSettings['cols_' + breakpointName]
      };
    });

    if ( 'yes' === elementSettings.arrows ) {
      swiperOptions.navigation = {
        nextEl: `.elementor-element-${this.getID()} .pt-swiper-button-next`,
        prevEl: `.elementor-element-${this.getID()} .pt-swiper-button-prev`
      };
    }

    if ( 'yes' === elementSettings.dots ) {
      swiperOptions.pagination = {
        el: `.elementor-element-${this.getID()} .pt-swiper-pagination`,
        type: 'bullets',
        clickable: true
      };
    }

    const Swiper = elementorFrontend.utils.swiper;

    this.swiper = new Swiper(elements.$swiperContainer, swiperOptions);
  }

  onInit() {
    this.initSwiper();
    this.switcher();
  }
}

jQuery(window).on('elementor/frontend/init', () => {
  elementorFrontend.elementsHandler.attachHandler('pt-pricing-table', PTPricingTableHandler);
});
