class PTTestimonialsHandler extends elementorModules.frontend.handlers.Base {
  getDefaultSettings() {
    return {
      selectors: {
        swiper: '.swiper'
      }
    };
  }

  getDefaultElements() {
    const selectors = this.getSettings('selectors');

    return {
      $swiperContainer: this.$element.find(selectors.swiper)
    }
  }

  initSwiper() {
    const elementSettings = this.getElementSettings();
    const elements = this.getDefaultElements();
    const elementorBreakpoints = elementorFrontend.config.responsive.activeBreakpoints;

    if ('carousel' != elementSettings.layout) {
      return;
    }

    const swiperOptions = {
      slidesPerView: elementSettings.cols ? elementSettings.cols : 1,
      spaceBetween: 30,
      loop: 'yes' === elementSettings.loop || 'style-2' === elementSettings.style,
      autoplay: 'yes' === elementSettings.autoplay,
      handleElementorBreakpoints: true,
    };

    swiperOptions.breakpoints = {};

    Object.keys(elementorBreakpoints).reverse().forEach((breakpointName) => {
      swiperOptions.breakpoints[elementorBreakpoints[breakpointName].value] = {
        slidesPerView: +elementSettings['cols_' + breakpointName] ? +elementSettings['cols_' + breakpointName] : 1
      };
    });

    if ('yes' === elementSettings.arrows) {
      swiperOptions.navigation = {
        nextEl: `.elementor-element-${this.getID()} .pt-swiper-button-next`,
        prevEl: `.elementor-element-${this.getID()} .pt-swiper-button-prev`
      };
    }

    if ('yes' === elementSettings.dots) {
      swiperOptions.pagination = {
        el: `.elementor-element-${this.getID()} .pt-swiper-pagination`,
        type: 'bullets',
        clickable: true
      };
    }

    if ('style-2' === elementSettings.style) {
      swiperOptions.effect = "creative";
      swiperOptions.creativeEffect = {
        prev: {
          shadow: false,
          opacity: .5,
          translate: [0, 50, -100],
          origin: "bottom center",
        },
        next: {
          opacity: .2,
          translate: [0, 90, -200],
          origin: "bottom center",
        }
      };
    }

    const Swiper = elementorFrontend.utils.swiper;

    this.swiper = new Swiper(elements.$swiperContainer, swiperOptions);
  }

  onInit() {
    this.initSwiper();
  }
}

jQuery(window).on('elementor/frontend/init', () => {
  elementorFrontend.elementsHandler.attachHandler('pt-testimonials', PTTestimonialsHandler);
});
