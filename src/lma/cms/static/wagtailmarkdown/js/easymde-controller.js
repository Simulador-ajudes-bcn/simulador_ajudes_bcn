// This file overrides the one from wagtailmarkdown package, so we can dispatch

class EasyMDEContainer extends window.StimulusModule.Controller {
    static values = { autodownload: Boolean};

    connect() {
        if (this.hasAutodownloadValue) {
            easymdeAttach(this.element.id, this.autodownloadValue);
        }
        else {
            easymdeAttach(this.element.id);
        }

        const easymdeEvent = new CustomEvent(
            'easymde-added',
            {
                detail: {
                    easymdeId: this.element.id
                },
                bubbles: true,
                cancelable: true
            }
        );
        document.dispatchEvent(easymdeEvent);
    }
}

window.wagtail.app.register('easymde', EasyMDEContainer);