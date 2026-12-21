// "On this page": a list of the page's sections. On wide screens it floats beside
// the article; on narrow screens it sits under the title, with a back-to-top button.
( function () {
	'use strict';

	var main = document.querySelector( '#main-content main' );
	var wrap = document.querySelector( '.main-content-wrap' );
	if ( ! main || ! wrap ) {
		return;
	}

	var headings = Array.prototype.filter.call( main.querySelectorAll( 'h2[id], h3[id]' ), function ( heading ) {
		return ! heading.closest( 'blockquote, details, table' );
	} );
	// Short pages don't need it.
	if ( headings.length < 4 ) {
		return;
	}

	var toc = document.createElement( 'details' );
	toc.className = 'page-toc';
	toc.open = true;
	var summary = document.createElement( 'summary' );
	summary.textContent = 'On this page';
	toc.appendChild( summary );
	var nav = document.createElement( 'nav' );
	nav.setAttribute( 'aria-label', 'On this page' );
	var list = document.createElement( 'ul' );
	var links = {};
	headings.forEach( function ( heading ) {
		var item = document.createElement( 'li' );
		item.className = 'page-toc-' + heading.tagName.toLowerCase();
		var link = document.createElement( 'a' );
		link.href = '#' + heading.id;
		link.textContent = heading.textContent.trim();
		item.appendChild( link );
		list.appendChild( item );
		links[ heading.id ] = link;
	} );
	nav.appendChild( list );
	toc.appendChild( nav );
	document.body.classList.add( 'has-page-toc' );

	var title = main.querySelector( 'h1' );
	var wide = window.matchMedia( '(min-width: 84rem)' );
	function place() {
		if ( wide.matches ) {
			wrap.appendChild( toc );
			toc.open = true;
		} else if ( title ) {
			title.insertAdjacentElement( 'afterend', toc );
		} else {
			main.insertBefore( toc, main.firstChild );
		}
	}
	place();
	wide.addEventListener( 'change', place );

	// Highlight the section being read.
	if ( 'IntersectionObserver' in window ) {
		var current = null;
		var observer = new IntersectionObserver( function ( entries ) {
			entries.forEach( function ( entry ) {
				if ( entry.isIntersecting ) {
					if ( current ) {
						current.removeAttribute( 'aria-current' );
					}
					current = links[ entry.target.id ];
					current.setAttribute( 'aria-current', 'true' );
				}
			} );
		}, { rootMargin: '0px 0px -75% 0px' } );
		headings.forEach( function ( heading ) {
			observer.observe( heading );
		} );
	}

	// Back-to-top button, for narrow screens once the list has scrolled away.
	var button = document.createElement( 'a' );
	button.href = '#top';
	button.className = 'back-to-top-button';
	button.setAttribute( 'aria-label', 'Back to top' );
	button.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M12 5l-7 7 1.4 1.4L11 8.8V20h2V8.8l4.6 4.6L19 12z" fill="currentColor"/></svg>';
	document.body.appendChild( button );
	function toggleButton() {
		button.classList.toggle( 'is-visible', ! wide.matches && window.scrollY > 600 );
	}
	window.addEventListener( 'scroll', toggleButton, { passive: true } );
	wide.addEventListener( 'change', toggleButton );
	toggleButton();
}() );
