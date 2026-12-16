function createCalculator(panel, display) {
    const math = {
        '+': (x,y) => x+y, '−': (x,y) => x-y,
        '×': (x,y) => x*y, '÷': (x,y) => x/y
    };
    const names = {'C':'Limpar','⌫':'Apagar último dígito','±':'Inverter sinal','÷':'Dividir','×':'Multiplicar','−':'Subtrair','+':'Somar','=':'Calcular','%':'Porcentagem',',':'Vírgula'};
    const shortcut = {'/':'÷','*':'×','-':'−','.':',',Enter:'=',Backspace:'⌫',Escape:'C',c:'C'};
    let entry, first, operation, finished;
    const fmt = n => String(n).replace('.', ',').replace('-', '−');
    function render(value, expression = '') {
        display.className = 'screen';
        display.replaceChildren();
        if (expression) {
            const line = document.createElement('span');
            line.textContent = expression;
            display.append(line);
        }
        const total = document.createElement('strong');
        total.textContent = value;
        if (value.length > 12) total.className = 'compact';
        else if (value.length > 7) total.className = 'long';
        display.append(total);
        for (const button of panel.querySelectorAll('.operator')) {
            button.classList.toggle('selected', button.textContent === operation);
        }
    }
    function clear(message = '0') {
        entry = '0'; first = operation = null; finished = false;
        render(message);
    }
    function press(key) {
        if (key === 'C') return clear();
        if (key in math || key === '=') {
            if (entry === '') {
                if (key !== '=') operation = key;
            } else if (operation) {
                const second = Number(entry);
                if (operation === '÷' && second === 0) return clear('Não é possível dividir por zero.');
                const answer = math[operation](first,second);
                if (!Number.isFinite(answer)) return clear('Resultado fora do limite.');
                entry = String(Number(answer.toPrecision(15)));
                if (key === '=') {
                    const expression = `${fmt(first)} ${operation} ${second < 0 ? '('+fmt(second)+')' : fmt(second)} =`;
                    operation = first = null;
                    finished = true;
                    render(fmt(entry), expression);
                    return;
                }
            }
            if (key !== '=' && entry !== '') {
                first = Number(entry); operation = key; entry = ''; finished = false;
            }
        } else if (key === '±' || key === '%') {
            entry = String(Number(entry || '0') * (key === '%' ? 0.01 : -1));
        } else {
            if (finished) clear();
            if (key === '⌫') entry = String(entry).includes('e') ? '0' : entry.slice(0,-1).replace(/^-$/, '') || '0';
            else if (key === ',') {
                if (!entry.includes('.') && !entry.includes('e')) entry = (entry || '0') + '.';
            } else if (entry.replace(/[-.]/g,'').length < 14 && !entry.includes('e')) entry = (entry === '0' ? '' : entry) + key;
        }
        render(fmt(entry || '0'), operation ? `${fmt(first)} ${operation}` : '');
    }
    const keys = ['C','⌫','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','±','0',',','='];
    panel.className = 'keys';
    for (const key of keys) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = key;
        if (names[key]) button.setAttribute('aria-label', names[key]);
        if (['C','⌫','%'].includes(key)) button.className = 'utility';
        if (key === '⌫') button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h11a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-7-7 7-7Zm3 4 6 6m0-6-6 6"/></svg>';
        if (key in math) button.className = 'operator';
        if (key === '=') button.className = 'primary';
        button.onclick = () => press(key);
        panel.append(button);
    }
    document.addEventListener('keydown', event => {
        if (panel.hidden || event.ctrlKey || event.altKey || event.metaKey || event.target.closest('select, input, dialog')) return;
        if (event.key === 'Enter' && event.target.closest('a,button')) return;
        if (/^[0-9.,+*/-]$/.test(event.key)) {
            display.tabIndex = -1;
            display.focus({preventScroll:true});
        }
        const key = shortcut[event.key] || event.key;
        if (keys.includes(key)) {
            event.preventDefault();
            press(key);
        }
    });
    return clear;
}