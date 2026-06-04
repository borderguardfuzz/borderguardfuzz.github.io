var SORBITOL = {

	init: function() {
		SORBITOL.HEADER.init();
		$('#promo').each(function() {
			SORBITOL.PROMO.init();
		});
		SORBITOL.SEARCH.init();
		SORBITOL.GLOBAL.init();
		setTimeout(function() {
			window.scrollTo(0, 1);
		}, 500);
	}

};

```js
SORBITOL.HEADER = {

	searchVisible: false,
	subMenuVisible: false,

	$header: $('#page > header'),
	$mainmenu: $('#mainmenu'),
	$submenu: $('#submenu'),
	$search: $('#search'),

	init: function() {

		this.SEGMENTER.init();
		this.SUBMENU.init();

		this.$mainmenu.find('li.submenu').bind('click', function(e) {

			e.preventDefault();

			SORBITOL.HEADER.$mainmenu
				.find('li')
				.removeClass('active');

			SORBITOL.HEADER.$submenu
				.find('ul > li')
				.removeClass('active');

			if (!SORBITOL.HEADER.subMenuVisible) {

				$(this).addClass('active');

				SORBITOL.HEADER.$header
					.removeClass('active search submenu')
					.addClass('active submenu');

				SORBITOL.HEADER.subMenuVisible = true;
				SORBITOL.HEADER.searchVisible = false;

			} else {

				$(this).removeClass('active');

				SORBITOL.HEADER.$header
					.removeClass('active submenu');

				SORBITOL.HEADER.subMenuVisible = false;
			}

			setTimeout(SORBITOL.HEADER.SUBMENU.checkMenuSize, 300);

		});

		this.$mainmenu.find('li.search').bind('click', function(e) {

			e.preventDefault();

			if (!$('#page').hasClass('search-result')) {

				SORBITOL.HEADER.$mainmenu
					.find('li')
					.removeClass('active');

				SORBITOL.HEADER.$submenu
					.find('ul > li')
					.removeClass('active');

				if (!SORBITOL.HEADER.searchVisible) {

					$(this).addClass('active');

					SORBITOL.HEADER.$header
						.removeClass('active submenu search')
						.addClass('active search');

					SORBITOL.HEADER.searchVisible = true;
					SORBITOL.HEADER.subMenuVisible = false;

				} else {

					$(this).removeClass('active');

					SORBITOL.HEADER.$header
						.removeClass('active search');

					SORBITOL.HEADER.searchVisible = false;
				}

				setTimeout(SORBITOL.HEADER.SUBMENU.checkMenuSize, 300);
			}

		});

	}

};

SORBITOL.HEADER.SEGMENTER = {

	segmentNames: ['private', 'small-business', 'corporate', 'aboutus'],
	currentSegmentIndex: 0,

	$segmenter: $('#submenu .segment-selector'),
	$list: $('#submenu .segment-selector ul'),
	$submenu: $('#submenu'),

	init: function() {

		this.setSizes();

		this.$segmenter.find('a.prev').bind('click', function(e) {

			e.preventDefault();

			SORBITOL.HEADER.SEGMENTER.currentSegmentIndex--;

			if (SORBITOL.HEADER.SEGMENTER.currentSegmentIndex < 1) {

				SORBITOL.HEADER.SEGMENTER.currentSegmentIndex = 0;
				$(this).hide();

			} else {

				$(this).show();
			}

			SORBITOL.HEADER.SEGMENTER.$segmenter
				.find('a.next')
				.show();

			SORBITOL.HEADER.SEGMENTER.switchSegment();

		});

		this.$segmenter.find('a.next').bind('click', function(e) {

			e.preventDefault();

			SORBITOL.HEADER.SEGMENTER.currentSegmentIndex++;

			if (
				SORBITOL.HEADER.SEGMENTER.currentSegmentIndex >
				SORBITOL.HEADER.SEGMENTER.segmentNames.length - 2
			) {

				SORBITOL.HEADER.SEGMENTER.currentSegmentIndex =
					SORBITOL.HEADER.SEGMENTER.segmentNames.length - 1;

				$(this).hide();

			} else {

				$(this).show();
			}

			SORBITOL.HEADER.SEGMENTER.$segmenter
				.find('a.prev')
				.show();

			SORBITOL.HEADER.SEGMENTER.switchSegment();

		});

		$(window).resize(SORBITOL.HEADER.SEGMENTER.setSizes);

	},

	setSizes: function() {

		SORBITOL.HEADER.SEGMENTER.$segmenter
			.find('ul')
			.width(
				SORBITOL.HEADER.SEGMENTER.$segmenter.width() *
				SORBITOL.HEADER.SEGMENTER.$segmenter.find('ul li').length
			)
			.find('li')
			.each(function(i) {

				$(this)
					.width(SORBITOL.HEADER.SEGMENTER.$segmenter.width())
					.css({
						left: i * $(this).width()
					});

			});

	},

	switchSegment: function() {

		var segment = this.segmentNames[this.currentSegmentIndex],
			pos = this.currentSegmentIndex * -this.$segmenter.width();

		this.$submenu
			.find('ul > li')
			.removeClass('active');

		this.$submenu
			.find('> ul')
			.removeClass('active')
			.filter('[id="' + segment + '"]')
			.addClass('active');

		this.$list.css(
			'-webkit-transform',
			'matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ' + pos + ', 0, 0, 1)'
		);

	}

};

SORBITOL.HEADER.SUBMENU = {

	$submenu: $('#submenu'),
	$landingMenu: $('#landingpage-menu'),
	$landingMenuMore: $('#landingpage-menu-more'),

	init: function() {

		this.$submenu.find('> ul > li').each(function() {

			$(this).bind('click', function(e) {

				e.preventDefault();

				SORBITOL.HEADER.SUBMENU.$submenu
					.find('ul > li')
					.not(this)
					.removeClass('active');

				$(this).toggleClass('active');

				setTimeout(SORBITOL.HEADER.SUBMENU.checkMenuSize, 300);

				$(this).delay(300).queue(function() {

					var pos = $(this).offset().top;

					if (
						SORBITOL.HEADER.SUBMENU.$submenu
							.find('ul > li.active')
							.length == 0
					) {

						$('body,html').stop().animate({
							scrollTop: 0
						}, 300);

					} else {

						$('body,html').stop().animate({
							scrollTop: pos
						}, 300);

					}

					$(this).dequeue();

				});

			});

			$(this).find('> ul > li').each(function() {

				$(this).bind('click', function(e) {
					e.stopPropagation();
				});

			});

		});

		this.$landingMenu.find('> li').each(function() {

			$(this).bind('click', function() {

				SORBITOL.HEADER.SUBMENU.$landingMenu
					.find('> li')
					.not(this)
					.removeClass('active');

				$(this).toggleClass('active');

			});

		});

		this.$landingMenuMore.find('> li').each(function() {

			$(this).bind('click', function(e) {

				e.preventDefault();

				SORBITOL.HEADER.SUBMENU.$landingMenuMore
					.find('> li')
					.not(this)
					.removeClass('active');

				$(this).toggleClass('active');

			});

		});

	},

	checkMenuSize: function() {

		if (
			(
				SORBITOL.HEADER.$submenu.height() +
				SORBITOL.HEADER.$submenu.position().top
			) > $(window).height()
		) {

			$('#page').height(
				SORBITOL.HEADER.$submenu.height() +
				SORBITOL.HEADER.$submenu.position().top +
				10
			);

		} else {

			$('#page').removeAttr('style');

		}

	}

};

$(document).ready(function() {
	SORBITOL.HEADER.init();
});
```


SORBITOL.HEADER.SEGMENTER = {

	segmentNames: ['private', 'small-business', 'corporate', 'aboutus'],
	currentSegmentIndex: 0,

	$segmenter: $('#submenu .segment-selector'),
	$list: $('#submenu .segment-selector ul'),
	$submenu: $('#submenu'),

	init: function() {

		this.setSizes();

		this.$segmenter.find('a.prev').bind('click', function(e) {

			e.preventDefault();

			SORBITOL.HEADER.SEGMENTER.currentSegmentIndex--;

			if (SORBITOL.HEADER.SEGMENTER.currentSegmentIndex < 1) {

				SORBITOL.HEADER.SEGMENTER.currentSegmentIndex = 0;
				$(this).hide();

			} else {

				$(this).show();
			}

			SORBITOL.HEADER.SEGMENTER.$segmenter
				.find('a.next')
				.show();

			SORBITOL.HEADER.SEGMENTER.switchSegment();

		});

		this.$segmenter.find('a.next').bind('click', function(e) {

			e.preventDefault();

			SORBITOL.HEADER.SEGMENTER.currentSegmentIndex++;

			if (
				SORBITOL.HEADER.SEGMENTER.currentSegmentIndex >
				SORBITOL.HEADER.SEGMENTER.segmentNames.length - 2
			) {

				SORBITOL.HEADER.SEGMENTER.currentSegmentIndex =
					SORBITOL.HEADER.SEGMENTER.segmentNames.length - 1;

				$(this).hide();

			} else {

				$(this).show();
			}

			SORBITOL.HEADER.SEGMENTER.$segmenter
				.find('a.prev')
				.show();

			SORBITOL.HEADER.SEGMENTER.switchSegment();

		});

		$(window).resize(SORBITOL.HEADER.SEGMENTER.setSizes);

	},

	setSizes: function() {

		SORBITOL.HEADER.SEGMENTER.$segmenter
			.find('ul')
			.width(
				SORBITOL.HEADER.SEGMENTER.$segmenter.width() *
				SORBITOL.HEADER.SEGMENTER.$segmenter.find('ul li').length
			)
			.find('li')
			.each(function(i) {

				$(this)
					.width(SORBITOL.HEADER.SEGMENTER.$segmenter.width())
					.css({
						left: i * $(this).width()
					});

			});

	},

	switchSegment: function() {

		var segment = this.segmentNames[this.currentSegmentIndex],
			pos = this.currentSegmentIndex * -this.$segmenter.width();

		this.$submenu
			.find('ul > li')
			.not(this)
			.removeClass('active');

		this.$submenu
			.find('> ul')
			.removeClass('active')
			.filter('[id="' + segment + '"]')
			.addClass('active');

		this.$list.css(
			'-webkit-transform',
			'matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ' + pos + ', 0, 0, 1)'
		);

	}

};

SORBITOL.HEADER.SUBMENU = {

	$submenu: $('#submenu'),
	$landingMenu: $('#landingpage-menu'),
	$landingMenuMore: $('#landingpage-menu-more'),

	init: function() {

		this.$submenu.find('> ul > li').each(function() {

			$(this).bind('click', function(e) {

				e.preventDefault();

				SORBITOL.HEADER.SUBMENU.$submenu
					.find('ul > li')
					.not(this)
					.removeClass('active');

				$(this).toggleClass('active');

				setTimeout(SORBITOL.HEADER.SUBMENU.checkMenuSize, 300);

				$(this).delay(300).queue(function() {

					var pos = $(this).offset().top;

					if (
						SORBITOL.HEADER.SUBMENU.$submenu
							.find('ul > li.active')
							.length == 0
					) {

						$('body,html').stop().animate({
							scrollTop: 0
						}, 300);

					} else {

						$('body,html').stop().animate({
							scrollTop: pos
						}, 300);

					}

					$(this).dequeue();

				});

			});

			$(this).find('> ul > li').each(function() {

				$(this).bind('click', function(e) {
					e.stopPropagation();
				});

			});

		});

		this.$landingMenu.find('> li').each(function() {

			$(this).bind('click', function(e) {

				//e.preventDefault();

				SORBITOL.HEADER.SUBMENU.$landingMenu
					.find('> li')
					.not(this)
					.removeClass('active');

				$(this).toggleClass('active');

			});

			$(this).find('> ul > li').each(function() {

				$(this).bind('click', function(e) {
					e.stopPropagation();
				});

			});

		});

		this.$landingMenuMore.find('> li').each(function() {

			$(this).bind('click', function(e) {

				e.preventDefault();

				SORBITOL.HEADER.SUBMENU.$landingMenuMore
					.find('> li')
					.not(this)
					.removeClass('active');

				$(this).toggleClass('active');

			});

			$(this).find('> ul > li').each(function() {

				$(this).bind('click', function(e) {
					e.stopPropagation();
				});

			});

		});

	},

	checkMenuSize: function() {

		if (
			(
				(
					SORBITOL.HEADER.$submenu.height() +
					SORBITOL.HEADER.$submenu.position().top
				) > $(window).height()
			) &&
			(
				(
					SORBITOL.HEADER.$submenu.height() +
					SORBITOL.HEADER.$submenu.position().top
				) > $('#page').height()
			)
		) {

			$('#page').height(
				SORBITOL.HEADER.$submenu.height() +
				SORBITOL.HEADER.$submenu.position().top +
				10
			);

		} else {

			$('#page').removeAttr('style');

		}

	}

};

operaMiniPromo = function() {

	var th = this;

	this.promoList = Array();

	this.promoCount = $('#promo .wrapper .slide').length;

	this.loadDatas = function () {

		$('#promo .slide').each(function(index, element) {

			th.promoList.push({
				'image': $(this).find('img:eq(1)').attr('data-src'),
				'href': $(this).attr('data-href'),
				'text': $(this).attr('data-promotext')
			});

		});

	};

	this.changePromo = function() {

		$('.wrapper').before(
			'<div id="opera-promo">' +
				'<a href="' + th.promoList[0]['href'] + '">' +
					'<img width="100%" alt="' + th.promoList[0]['text'] + '" src="' + th.promoList[0]['image'] + '" />' +
				'</a>' +
			'</div>'
		);

		$('.wrapper').remove();

	};

	this.initPager = function() {

		var $li = null;

		for (var i = 0; i < this.promoCount; i++) {

			$li = $('<li>' + i + '</li>');

			if (i == 0) {
				$li.addClass('active');
			}

			$li.bind('click', function() {

				var index = $(this).index();

				$('#opera-promo')
					.find('a')
						.attr('href', th.promoList[index]['href'])
						.find('img')
							.attr('alt', th.promoList[index]['text'])
							.attr('src', th.promoList[index]['image']);

				$('#promo .info p').text(th.promoList[index]['text']);

				$('#promo .pager ul li').removeClass('active');

				$(this).addClass('active');

			});

			$('#promo .pager')
				.find('ul')
				.append($li);

		}

	};

	this.init = function() {

		th.loadDatas();
		th.initPager();
		th.changePromo();

	};

};

SORBITOL.PROMO = {

	options: {
		snapThreshold: $(window).width() / 2,
		swipeMinTime: 400,
		swipeThreshold: 50,
		swipeDoublePercent: 85
	},

	currentIndex: 0,
	autoSlide: true,

	promoDatas: {
		startX: 0,
		startY: 0,
		startTime: 0,
		movement: 0,
		translate: 0,
		active: false
	},

	timerId: 0,
	promoCount: $('#promo .wrapper .slide').length,
	winw: $(window).width(),

	$info: $('#promo .info'),
	$wrapper: $('#promo .wrapper'),
	$pager: $('#promo .pager'),

	init: function() {

		if ($('#promo').hasClass('static-promo')) {

			this.setStaticPromo();

			$(window).resize(this.setStaticPromo);

		} else if (isOperaMini()) {

			op = new operaMiniPromo();
			op.init();

		} else {

			this.setPromoSizes();

			this.bindTouchEvents();

			this.initPromos();

			this.initPager();

			$(window).resize(this.setPromoSizes);

			$(window).bind(
				'orientationchange',
				this.setPromoSizes
			);

		}

	},

	initPromos: function() {

		this.timerId = setTimeout(function() {

			SORBITOL.PROMO.snapPromo(
				'left',
				1
			);

		}, SORBITOL.PROMO.$wrapper
			.find('.slide')
			.eq(SORBITOL.PROMO.currentIndex)
			.data('timer'));

	},

	initPager: function() {

		var $li = null;

		for (var i = 0; i < this.promoCount; i++) {

			$li = $('<li>' + i + '</li>');

			if (i == 0) {
				$li.addClass('active');
			}

			$li.bind('click', function() {

				var dir = 'left';

				if (
					SORBITOL.PROMO.currentIndex <
					$(this).index()
				) {
					dir = 'right';
				}

				SORBITOL.PROMO.pauseAutoSlide();

				SORBITOL.PROMO.currentIndex =
					$(this).index();

				SORBITOL.PROMO.snapPromo();

			});

			this.$pager
				.find('ul')
				.append($li);

		}

	},

	setStaticPromo: function() {

		$('#promo.static-promo')
			.find('.wrapper img')
			.each(function() {

				var img = $(this).data('src');

				$(this).parent().css(
					'background',
					'url(' + img + ') center bottom no-repeat'
				);

			});

	},

	setPromoSizes: function(e) {

		var winw =
			!isOperaMini()
				? $(window).width()
				: 320;

		var ratio = 0;

		SORBITOL.PROMO.winw = winw;

		$('#promo .wrapper').width(
			$('#promo')
				.find('.slide')
				.length * winw
		);

		$('#promo')
			.find('.slide')
			.each(function(i) {

				$(this).css({
					left: i * (winw - 10),
					width: winw
				});

				$(this)
					.find('img')
					.each(function() {

						$(this).load(function() {

							$(this).width(
								!isOperaMini()
									? winw
									: '100%'
							);

							ratio =
								$(this).width() /
								$(this).height();

							if (
								$(this).height() <
								$(this).parent().height()
							) {

								$(this)
									.height(
										$(this)
											.parent()
											.height()
									)
									.width(
										$(this).height() *
										ratio
									)
									.css({
										left:
											(
												(winw - 20) -
												(
													$(this).height() *
													ratio
												)
											) / 2
									});

							} else {

								$(this).css({
									left: 0
								});

							}

							$(this)
								.css({
									position: 'relative'
								})
								.data({
									ratio: ratio
								})
								.show();

						});

						if (typeof e == 'object') {

							$(this).width(winw);

							ratio =
								$(this).data().ratio;

							$(this)
								.height(
									$(this).width() /
									ratio
								)
								.css({
									left:
										(
											winw -
											$(this).width()
										) / 2
								});

							if (
								$(this).height() <
								$(this).parent().height()
							) {

								$(this)
									.height(
										$(this)
											.parent()
											.height()
									)
									.width(
										$(this).height() *
										ratio
									)
									.css({
										left:
											(
												(winw - 20) -
												(
													$(this).height() *
													ratio
												)
											) / 2
									});

							}

							$(this)
								.css({
									position: 'relative'
								})
								.show();

						} else {

							$(this).attr(
								'src',
								$(this).data('src')
							);

						}

					});

			});

		SORBITOL.PROMO.$wrapper.css(
			'-webkit-transform',
			'matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ' +
			(
				SORBITOL.PROMO.currentIndex *
				-SORBITOL.PROMO.winw
			) +
			', 0, 0, 1)'
		);

	},

	bindTouchEvents: function() {

		this.$wrapper

		.bind('touchstart', function(event) {

			var e = event.originalEvent;

			SORBITOL.PROMO.promoDatas.startX =
				e.targetTouches[0].pageX;

			SORBITOL.PROMO.promoDatas.startY =
				e.targetTouches[0].pageY;

			SORBITOL.PROMO.promoDatas.startTime =
				new Date().getTime();

			SORBITOL.PROMO.promoDatas.active = true;

			SORBITOL.PROMO.pauseAutoSlide();

			$(this).removeClass('snapping');

		})

		.bind('touchmove', function(event) {

			var e = event.originalEvent,
				winw = SORBITOL.PROMO.winw;

			if (SORBITOL.PROMO.promoDatas.active) {

				var movementX =
					parseInt(
						e.targetTouches[0].pageX -
						SORBITOL.PROMO.promoDatas.startX
					),

					newpos =
						SORBITOL.PROMO.promoDatas.translate +
						movementX;

				if (Math.abs(movementX) > 30) {
					event.preventDefault();
				}

				SORBITOL.PROMO.currentIndex =
					Math.floor(
						Math.abs(
							newpos /
							SORBITOL.PROMO.winw
						)
					);

				if (
					newpos >
					SORBITOL.PROMO.options.snapThreshold
				) {

					SORBITOL.PROMO.promoDatas.translate = 0;

					newpos = 0;

					movementX = 0;

					SORBITOL.PROMO.$wrapper
						.addClass('snapping');

				}

				if (
					newpos <
					(
						(
							SORBITOL.PROMO.promoCount - 1
						) * -winw
					) -
					SORBITOL.PROMO.options.snapThreshold
				) {

					SORBITOL.PROMO.promoDatas.translate =
						(
							SORBITOL.PROMO.promoCount - 1
						) * -winw;

					newpos =
						(
							SORBITOL.PROMO.promoCount - 1
						) * -winw;

					movementX = 0;

					SORBITOL.PROMO.$wrapper
						.addClass('snapping');

				}

				SORBITOL.PROMO.promoDatas.movement =
					movementX;

				$(this).css(
					'-webkit-transform',
					'matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ' +
					newpos +
					', 0, 0, 1)'
				);

			}

		})

		.bind('touchend', function() {

			SORBITOL.PROMO.promoDatas.active = false;

			SORBITOL.PROMO.promoDatas.translate +=
				SORBITOL.PROMO.promoDatas.movement;

			if (
				SORBITOL.PROMO.promoDatas.startTime +
				SORBITOL.PROMO.options.swipeMinTime >
				new Date().getTime()
				&&
				Math.abs(
					SORBITOL.PROMO.promoDatas.movement
				) >
				SORBITOL.PROMO.options.swipeThreshold
			) {

				if (
					SORBITOL.PROMO.promoDatas.movement > 0
				) {

					SORBITOL.PROMO.snapPromo(
						'right',
						Math.abs(
							SORBITOL.PROMO.promoDatas.movement /
							SORBITOL.PROMO.winw
						) * 100
					);

				} else {

					SORBITOL.PROMO.snapPromo(
						'left',
						Math.abs(
							SORBITOL.PROMO.promoDatas.movement /
							SORBITOL.PROMO.winw
						) * 100
					);

				}

			} else {

				if (
					Math.abs(
						SORBITOL.PROMO.promoDatas.translate %
						SORBITOL.PROMO.winw
					) <
					SORBITOL.PROMO.options.snapThreshold
				) {

					SORBITOL.PROMO.snapPromo(
						'right',
						0
					);

				} else if (
					Math.abs(
						SORBITOL.PROMO.promoDatas.translate %
						SORBITOL.PROMO.winw
					) >
					SORBITOL.PROMO.winw -
					SORBITOL.PROMO.options.snapThreshold
				) {

					SORBITOL.PROMO.snapPromo(
						'left',
						0
					);

				}

			}

			SORBITOL.PROMO.promoDatas.movement = 0;

			SORBITOL.PROMO.continueSlide();

		});

	},

	snapPromo: function(dir, movementSize) {

		var stepSize = 1,
			target = 0;

		if (
			(
				dir == 'left' &&
				SORBITOL.PROMO.currentIndex <
				SORBITOL.PROMO.promoCount - 1
			)
			||
			(
				dir == 'right' &&
				SORBITOL.PROMO.currentIndex > 0
			)
		) {

			if (
				(typeof movementSize) &&
				(
					movementSize >
					SORBITOL.PROMO.options.swipeDoublePercent
				) &&
				(
					SORBITOL.PROMO.currentIndex <
					SORBITOL.PROMO.promoCount - 2
				) &&
				(
					SORBITOL.PROMO.currentIndex > 0
				)
			) {

				stepSize = 2;

			}

			if (dir == 'left') {

				SORBITOL.PROMO.currentIndex +=
					stepSize;

			} else {

				SORBITOL.PROMO.currentIndex -=
					stepSize - 1;

			}

			target =
				-1 *
				SORBITOL.PROMO.currentIndex *
				SORBITOL.PROMO.winw;

			if (target > 0) {
				target = 0;
			}

			if (isOperaMini()) {

				this.$wrapper.animate({
					marginLeft: target
				}, 200);

			} else {

				this.$wrapper
					.addClass('snapping')
					.css(
						'-webkit-transform',
						'matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ' +
						(
							target +
							(
								10 *
								SORBITOL.PROMO.currentIndex
							)
						) +
						', 0, 0, 1)'
					);

			}

			setTimeout(function() {

				SORBITOL.PROMO.$wrapper
					.removeClass('snapping');

			}, 300);

			SORBITOL.PROMO.promoDatas.translate =
				target;

			if (movementSize > 0) {

				SORBITOL.PROMO.setActivePage();

				SORBITOL.PROMO.setActiveText();

			}

		} else {

			target =
				-1 *
				SORBITOL.PROMO.currentIndex *
				SORBITOL.PROMO.winw;

			if (isOperaMini()) {

				this.$wrapper.animate({
					marginLeft: target
				}, 200);

			} else {

				this.$wrapper
					.addClass('snapping')
					.css(
						'-webkit-transform',
						'matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ' +
						target +
						', 0, 0, 1)'
					);

			}

			if (
				target !=
				SORBITOL.PROMO.promoDatas.translate
			) {

				SORBITOL.PROMO.promoDatas.translate =
					target;

				setTimeout(function() {

					SORBITOL.PROMO.$wrapper
						.removeClass('snapping');

				}, 300);

				SORBITOL.PROMO.setActivePage();

				SORBITOL.PROMO.setActiveText();

			}

		}

		if (SORBITOL.PROMO.autoSlide) {

			SORBITOL.PROMO.setNextSlide();

		} else {

			SORBITOL.PROMO.continueSlide();

		}

	},

	setNextSlide: function() {

		var timer =
			SORBITOL.PROMO.$wrapper
				.find('.slide')
				.eq(SORBITOL.PROMO.currentIndex)
				.data('timer');

		if (this.autoSlide) {

			clearTimeout(SORBITOL.PROMO.timerId);

			this.timerId = setTimeout(function() {

				if (
					SORBITOL.PROMO.currentIndex ==
					SORBITOL.PROMO.promoCount - 1
				) {

					SORBITOL.PROMO.currentIndex = -1;

				}

				SORBITOL.PROMO.snapPromo(
					'left',
					1
				);

			}, timer);

		}

	},

	continueSlide: function() {

		clearTimeout(SORBITOL.PROMO.timerId);

		this.autoSlide = true;

		this.setNextSlide();

	},

	pauseAutoSlide: function() {

		this.autoSlide = false;

		clearTimeout(SORBITOL.PROMO.timerId);

	},

	setActivePage: function() {

		this.$pager
			.find('ul li')
			.removeClass('active')
			.eq(this.currentIndex)
			.addClass('active');

	},

	setActiveText: function() {

		if (
			SORBITOL.PROMO.$info
				.find('p')
				.removeClass('out')
				.text()
			!=
			SORBITOL.PROMO.$wrapper
				.find('.slide')
				.eq(SORBITOL.PROMO.currentIndex)
				.data('promotext')
		) {

			this.$info
				.find('p')
				.addClass('out')
				.delay(300)
				.queue(function() {

					SORBITOL.PROMO.$info
						.find('p')
						.removeClass('out')
						.text(
							SORBITOL.PROMO.$wrapper
								.find('.slide')
								.eq(SORBITOL.PROMO.currentIndex)
								.data('promotext')
						);

					SORBITOL.PROMO.$info
						.find('.btn')
						.attr(
							'href',
							SORBITOL.PROMO.$wrapper
								.find('.slide')
								.eq(SORBITOL.PROMO.currentIndex)
								.data('href')
						);

					$(this).dequeue();

				});

		}

	}

};

SORBITOL.SEARCH = {

	settings: {
		manufacturers: [],
		maxprice: 200000,
		category: '',
		tarifa: 2,
		order: 'date desc'
	},

	$searchFilters: $('#search-filters'),

	init: function() {

		this.bindEvents();

	},

	bindEvents: function() {

		$('#device-type li').each(function(index, value) {

			$(this).bind('click', function() {

				$(this)
					.siblings()
					.removeClass('active');

				$(this)
					.addClass('active');

				switch (index) {

					// Mobiltelefonok
					case 0:
						// ajax search
						break;

					// Tablet
					case 1:
						// ajax search
						break;

					// Netbook-laptop
					case 2:
						// ajax search
						break;

					// Modem
					case 3:
						// ajax search
						break;

				}

			});

		});

		this.$searchFilters
			.find('.filter-group h1')
			.bind('click', function() {

				SORBITOL.SEARCH.$searchFilters
					.find('.filter-group')
					.not($(this).parent())
					.removeClass('open');

				$(this)
					.parent()
					.toggleClass('open');

				$(this)
					.parent()
					.delay(300)
					.queue(function() {

						var pos =
							$(this).offset().top;

						$('body,html')
							.stop()
							.animate({
								scrollTop: pos
							}, 300);

						$(this).dequeue();

					});

			});

		this.$searchFilters
			.find('.filter-group .manufacturers .wrapper .item')
			.each(function() {

				$(this).bind('click', function() {

					$(this)
						.toggleClass('active');

					if (
						$(this)
							.hasClass('active')
					) {

						$(this)
							.next('input')
							.attr(
								'checked',
								'checked'
							);

					} else {

						$(this)
							.next('input')
							.removeAttr('checked');

					}

				});

			});

		this.$searchFilters
			.find('.filter-group .style ul li')
			.each(function() {

				$(this).bind('click', function() {

					$(this)
						.toggleClass('active');

				});

			});

		this.$searchFilters
			.find('.filter-group .max-price input')
			.each(function() {

				$(this)

				.bind('click', function() {

					$('#max-price-hidden')
						.val($(this).val());

				})

				.bind('change', function() {

					$('#max-price-hidden')
						.val($(this).val());

				});

			});

		this.$searchFilters
			.find('.filter-group .tariff ul li')
			.each(function() {

				$(this).bind('click', function() {

					$(this)
						.toggleClass('active');

					if (
						$(this)
							.hasClass('active')
					) {

						$('#tariff_' +
							$(this).data('id'))
							.attr(
								'checked',
								'checked'
							);

					} else {

						$('#tariff_' +
							$(this).data('id'))
							.removeAttr('checked');

					}

				});

			});

		this.$searchFilters
			.find('.filter-group .properties .wrapper .item')
			.each(function() {

				$(this).bind('click', function() {

					$(this)
						.toggleClass('active');

				});

			});

		this.$searchFilters
			.find('footer button.search')
			.each(function() {

				$(this).bind('click', function() {

					SORBITOL.SEARCH.$searchFilters
						.toggleClass('open');

					if (
						SORBITOL.SEARCH.$searchFilters
							.hasClass('open')
					) {

						$(this).html(
							'Keresés <span></span>'
						);

					} else {

						$('#search-form')
							.submit();

						/*
						$(this).html(
							'Új keresés <span></span>'
						);

						$(this)
							.parent()
							.delay(300)
							.queue(function() {

								var pos =
									$(this).offset().top;

								$('body,html')
									.stop()
									.animate({
										scrollTop: pos
									}, 300);

								$(this).dequeue();

							});
						*/

					}

				});

			});

		$('#search-result').each(function() {

			$('#period').bind('change', function(e) {

				$('#scategory').val(
					$('#period option:selected')
						.data('category')
				);

				$('#search-result .select-grp > form')
					.submit();

			});

		});

	}

};

SORBITOL.GLOBAL = {

	init: function() {

		this.customSelects();

		//this.filterImages();

		this.checkLists();

		this.unheightTables();

		this.operaMiniFallbacks();

	},

	operaMiniFallbacks: function() {

		if (!isOperaMini()) {
			return false;
		}

		// image src

		$("img").map(function() {

			if ($(this).attr('data-src')) {

				$(this).attr({
					src: $(this).attr('data-src')
				});

			}

		});

		/*
		$("#page section.block .item-list .item")
			.hover(function() {

				$(this).addClass('hover');

			}, function() {

				$(this).removeClass('hover');

			});
		*/

	},

	customSelects: function() {

		$('#page .select-grp').each(function() {

			var $select =
					$(this).find('select'),

				$replace =
					$(this)
						.find('span.select-replace b');

			$select.bind('change', function() {

				if (
					typeof(
						$(this)
							.find(':selected')
							.data('num')
					) == 'undefined'
				) {

					$replace.text(
						$(this)
							.find(':selected')
							.text()
					);

				} else {

					var num = parseInt(
						$(this)
							.find(':selected')
							.data('num')
					);

					$replace.html(
						$(this)
							.find(':selected')
							.text() +
						'<span>(' +
						num +
						')</span>'
					);

				}

			});

		});

	},

	checkLists: function() {

		$('#page section.block > ul:not(#landingpage-menu-more) li, #page section.block .content > ul:not(#landingpage-menu-more) li')
			.each(function() {

				if (
					$(this)
						.find('> span')
						.length == 0
				) {

					$(this).append(
						'<span></span>'
					);

				}

			});

	},

	filterImages: function() {

		if (window.devicePixelRatio > 1) {

			$('#page img.high').each(function() {

				$(this).attr(
					'src',
					$(this).data('src')
				);

			});

		} else {

			$('#page img.low').each(function() {

				$(this).attr(
					'src',
					$(this).data('src')
				);

			});

		}

	},

	unheightTables: function() {

		$('#page .content table').each(function() {

			$(this).attr('height', '');

		});

	}

};

function isOperaMini() {

	return (
		Object.prototype.toString.call(window.operamini) === "[object OperaMini]"
	);

	//navigator.userAgent.indexOf('Opera Mobi') < 0 ? false : true;

}

$(document).ready(function() {

	SORBITOL.init();

	MBP.scaleFix();

	$('button.search').bind('click', function() {

		$('#search-shop-form').submit();

	});

});

// css include for opera mini:
if (isOperaMini()) {
	$('head').append('<link rel="stylesheet" href="/assets/css/style-opera-mini.css' + Math.random() * 3000 + '">');
	//$('head').append('<link rel="stylesheet" href="/assets/css/style-opera-mini.css">');
}