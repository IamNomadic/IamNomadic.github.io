(() => {
    const form = document.querySelector('#bug-report');
    const result = document.querySelector('#report-result');
    const reportText = document.querySelector('#report-text');
    const email = document.querySelector('#report-email');
    const service = form.elements.namedItem('service');
    const otherService = form.elements.namedItem('otherService');
    const otherServiceField = document.querySelector('#other-service-field');
    form.hidden = false;

    service.addEventListener('change', () => {
        const isOther = service.value === 'Other service';
        otherServiceField.hidden = !isOther;
        otherService.required = isOther;
        otherService.setCustomValidity('');
    });

    form.addEventListener('submit', event => {
        event.preventDefault();
        const fields = new FormData(form);
        const value = name => fields.get(name).trim();
        const required = ['summary', 'steps', 'expected', 'actual'];
        if (service.value === 'Other service') required.push('otherService');
        for (const name of required) {
            const field = form.elements.namedItem(name);
            field.setCustomValidity(value(name) ? '' : 'Please enter a response.');
            if (!field.reportValidity()) return;
        }
        const serviceName = service.value === 'Other service' ? value('otherService') : value('service');
        const subject = `[Bug report] ${serviceName}: ${value('summary')}`;
        const body = [
            `Game or service: ${serviceName}`,
            `Summary: ${value('summary')}`,
            '',
            'Steps to reproduce:',
            value('steps'),
            '',
            'Expected result:',
            value('expected'),
            '',
            'Actual result:',
            value('actual'),
            '',
            `Device / browser / version: ${value('environment') || 'Not provided'}`
        ].join('\n');
        reportText.value = `Subject: ${subject}\n\n${body}`;
        email.href = `mailto:madsandgames@yahoo.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        result.hidden = false;
        result.scrollIntoView({ block: 'nearest' });
        email.focus();
    });

    form.addEventListener('input', event => {
        event.target.setCustomValidity?.('');
        result.hidden = true;
    });
    form.addEventListener('change', () => { result.hidden = true; });
})();
