const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const links = [...document.querySelectorAll('nav a')];
const palette = [...document.querySelectorAll('.swatch')];
const dialog = $('dialog');
const names = [['Nome', 'Ex.: Ana'], ['Sobrenome', 'Ex.: Silva']];
const numbers = [['Primeiro número', 'Ex.: 12'], ['Segundo número', 'Ex.: 8']];
const exercises = [
    ['Junte nome e sobrenome para criar uma saudação usando o operador +.', names],
    ['Abra a janela e digite seu nome para receber uma mensagem de boas-vindas.', []],
    ['Informe um número inteiro de cada vez. O laboratório soma os dois no final.', []],
    ['Passe dois números inteiros para a função soma e confira o valor retornado.', numbers],
    ['Use um contador para repetir uma mensagem de 1 a 10 vezes.', [['Mensagem', 'Olá, mundo!'], ['Repetições', '10']]],
    ['Use as teclas ou o teclado. As operações são feitas na ordem digitada. A tecla % divide o número por 100.', []],
    ['Encontre as raízes reais de ax² + bx + c = 0. Exemplo: a = 1, b = −5 e c = 6.', [['Coeficiente a','1'],['Coeficiente b','−5'],['Coeficiente c','6']]],
    ['Escolha uma estação para consultar o período aproximado no hemisfério sul. As datas variam conforme o ano.', []],
    ['Gere uma sequência crescente ou decrescente de até 100 números inteiros.', [['Início','1'],['Fim','10']]],
    ['Confira se uma divisão entre números inteiros tem resto zero.', [['Dividendo','20'],['Divisor','4']]]
];
const clearCalculator = createCalculator($('#calc'), $('#result'));
const seasons = [
    ['Primavera','setembro','dezembro'], ['Verão','dezembro','março'],
    ['Outono','março','junho'], ['Inverno','junho','setembro']
];
let current = 0;
let step = 0;
let first;

function preferences(color, dark) {
    root.dataset.color = palette.some(b => b.dataset.color === color) ? color : 'green';
    root.dataset.theme = dark ? 'dark' : 'light';
    $('#theme').setAttribute('aria-pressed', dark);
    $('#theme').title = dark ? 'Usar tema claro' : 'Usar tema escuro';
    palette.forEach(b => b.setAttribute('aria-pressed', b.dataset.color === root.dataset.color));
    try { localStorage.setItem('jslab.preferences', JSON.stringify([root.dataset.color, dark])); } catch {}
}
let saved;
try { saved = JSON.parse(localStorage.getItem('jslab.preferences')); } catch {}
preferences(saved?.[0], saved?.[1] === true);
$('#theme').onclick = () => preferences(root.dataset.color, root.dataset.theme !== 'dark');
palette.forEach(b => b.onclick = () => preferences(b.dataset.color, root.dataset.theme === 'dark'));

function field(parent, [label, hint], numeric = false, initial = '') {
    const wrap = document.createElement('label');
    const input = document.createElement('input');
    const error = document.createElement('small');
    input.id = parent.id + parent.childElementCount;
    input.placeholder = hint;
    input.maxLength = numeric ? 20 : 80;
    if (current === 6) input.inputMode = 'decimal';
    else if (numeric || current >= 8) input.inputMode = 'numeric';
    input.defaultValue = initial;
    error.id = input.id + '-error';
    error.setAttribute('role', 'alert');
    input.setAttribute('aria-describedby', error.id);
    wrap.htmlFor = input.id;
    wrap.append(label, input, error);
    parent.append(wrap);
    input.oninput = () => {
        input.removeAttribute('aria-invalid');
        error.textContent = '';
        if (parent.id === 'inputs') resetResult();
    };
    return input;
}
function invalid(input, message) {
    input.setAttribute('aria-invalid', 'true');
    input.nextElementSibling.textContent = message;
    input.focus();
}
function integer(value) {
    return /^[+-]?\d+$/.test(value) && Number.isSafeInteger(Number(value));
}
function resetResult() {
    $('#result').className = 'empty';
    $('#result').textContent = 'Execute o exercício para ver o resultado aqui.';
}
function show(text, popup = false, total = null) {
    $('#result').className = '';
    $('#result').textContent = text;
    if (!popup) return;
    $('#modal').classList.add('done');
    $('#dialog-title').textContent = 'Resultado';
    $('#message').textContent = text;
    if (total !== null) {
        const value = document.createElement('strong');
        value.textContent = total;
        $('#message').textContent = text.split(' = ')[0] + ' = ';
        $('#message').append(value);
    }
    $('#question').replaceChildren();
    $('#cancel').hidden = true;
    $('#next').textContent = 'Entendi';
    dialog.showModal();
    $('#next').focus();
}
function ask(index) {
    step = index;
    const greeting = current === 1;
    $('#modal').classList.remove('done');
    $('#dialog-title').textContent = greeting ? 'Como você se chama?' : step ? 'Segundo número' : 'Primeiro número';
    $('#message').textContent = greeting ? 'Pode usar um apelido.' : step ? `Primeiro número: ${first}` : 'Digite um número inteiro.';
    $('#question').replaceChildren();
    const input = field($('#question'), greeting ? names[0] : numbers[step], !greeting);
    $('#cancel').hidden = false;
    $('#next').textContent = greeting ? 'Confirmar' : step ? 'Somar' : 'Continuar';
    if (!dialog.open) dialog.showModal();
    input.focus();
}
$('#cancel').onclick = () => dialog.close();
dialog.onclose = () => { first = undefined; $('#run').focus({preventScroll:true}); };
$('#modal').onsubmit = event => {
    event.preventDefault();
    const input = $('#question input');
    if (!input) return dialog.close();
    const value = input.value.trim();
    if (current === 1) {
        if (!value) return invalid(input, 'Digite seu nome.');
        show(`Olá, ${value}. Boas-vindas ao laboratório!`);
    } else {
        if (!integer(value)) return invalid(input, 'Digite um número inteiro válido.');
        if (step === 0) { first = Number(value); return ask(1); }
        if (!Number.isSafeInteger(first + Number(value))) return invalid(input, 'A soma é grande demais. Use valores menores.');
        show(addition(first, Number(value)));
    }
    dialog.close();
};
const pretty = n => String(n).replace('-', '−').replace('.', ',');
const signed = n => n < 0 ? `(${pretty(n)})` : pretty(n);
const addition = (a,b) => `${pretty(a)} + ${signed(b)} = ${pretty(a+b)}`;
function bhaskara() {
    const inputs = [...$('#inputs').querySelectorAll('input')];
    const values = inputs.map(input => input.value.trim().replace('−','-').replace(',','.'));
    const bad = values.findIndex(value => !/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(value) || !Number.isFinite(+value));
    if (bad !== -1) return invalid(inputs[bad], 'Digite um número válido.');
    const [a,b,c] = values.map(Number);
    if (!a) return invalid(inputs[0], 'O valor de a deve ser diferente de zero.');
    const delta = b*b - 4*a*c;
    const format = n => pretty(Number(n.toPrecision(12)));
    if (!Number.isFinite(delta) || !Number.isFinite(2*a)) return invalid(inputs[0], 'Use coeficientes menores.');
    const steps = `Δ = ${signed(b)}² − 4 × ${signed(a)} × ${signed(c)} = ${format(delta)}\n`;
    if (delta < 0) return show(steps + 'Não há raízes reais.');
    const x1 = (-b + Math.sqrt(delta))/(2*a);
    const x2 = (-b - Math.sqrt(delta))/(2*a);
    if (![x1,x2].every(Number.isFinite)) return invalid(inputs[0], 'Valores fora do intervalo de cálculo.');
    const formula = `x = (${pretty(-b)} ± √${format(delta)}) / (2 × ${signed(a)})`;
    const roots = `x₁ = ${format(x1)}\nx₂ = ${format(x2)}`;
    show(`${steps}${formula}\n\n${roots}`);
}
function soma(a, b) { return a + b; }
$('#experiment').onsubmit = event => {
    event.preventDefault();
    if (current === 1 || current === 2) return ask(0);
    if (current === 5) return;
    if (current === 6) return bhaskara();
    if (current === 7) {
        const [name,start,end] = seasons[$('#season').selectedIndex];
        return show(`${name} no hemisfério sul: de ${start} a ${end}.`);
    }
    const [a,b] = $('#inputs').querySelectorAll('input');
    const x = a.value.trim(), y = b.value.trim();
    if (current === 0) {
        if (!x) return invalid(a, 'Digite o nome.');
        if (!y) return invalid(b, 'Digite o sobrenome.');
        show('Olá, ' + x + ' ' + y + '!', true);
    } else if (current === 8 || current === 9) {
        if (!integer(x)) return invalid(a, 'Digite um número inteiro válido.');
        if (!integer(y)) return invalid(b, 'Digite um número inteiro válido.');
        const first = Number(x), last = Number(y);
        if (current === 8) {
            if (Math.abs(last-first) >= 100) return invalid(b, 'A lista pode ter até 100 números.');
            const direction = last < first ? -1 : 1;
            return show(Array.from({length:Math.abs(last-first)+1}, (_,i) => first+i*direction).join(', '));
        }
        if (!last) return invalid(b, 'Não é possível dividir por zero.');
        const remainder = first % last;
        return show(`${first} ${remainder ? 'não é' : 'é'} divisível por ${last}. Resto: ${remainder}.`);
    } else if (current === 3) {
        if (!integer(x)) return invalid(a, 'Digite o primeiro número inteiro.');
        if (!integer(y)) return invalid(b, 'Digite o segundo número inteiro.');
        const result = soma(Number(x), Number(y));
        if (!Number.isSafeInteger(result)) return invalid(b, 'A soma é grande demais. Use valores menores.');
        show(addition(Number(x), Number(y)), true, pretty(result));
    } else {
        if (!x) return invalid(a, 'Digite uma mensagem.');
        if (!integer(y) || +y < 1 || +y > 10) return invalid(b, 'Escolha um inteiro de 1 a 10.');
        const lines = [];
        let i = 1;
        while (i <= Number(y)) lines.push(`${i++}. ${x}`);
        show(lines.join('\n'));
    }
};
$('#experiment').onreset = () => {
    $('#inputs').querySelectorAll('input').forEach(input => input.oninput());
    resetResult();
    ($('#inputs input') || $('#run')).focus();
};
links.forEach(link => $('#mobile').add(new Option(link.textContent, link.hash)));
$('#mobile').onchange = event => { location.hash = event.target.value; };
function selectExercise() {
    if (dialog.open) dialog.close();
    current = Math.max(0, links.findIndex(link => link.hash === location.hash));
    const active = links[current];
    links.forEach(link => link.removeAttribute('aria-current'));
    active.setAttribute('aria-current','page');
    $('#mobile').value = active.hash;
    $('#title').textContent = active.textContent;
    document.title = `${active.textContent} | Laboratório JavaScript`;
    const [intro,fields] = exercises[current];
    $('#intro').textContent = intro;
    $('#inputs').replaceChildren();
    fields.forEach((spec,i) => field($('#inputs'),spec,current === 3 || (current === 4 && i === 1),current === 4 ? spec[1] : ''));
    $('#calc').hidden = current !== 5;
    $('#inputs').classList.toggle('trio', current === 6);
    $('#run span').textContent = current === 7 ? 'Consultar' : [3,6].includes(current) ? 'Calcular' : 'Executar';
    if (current === 7) {
        const label = document.createElement('label');
        label.textContent = 'Estação';
        const select = document.createElement('select');
        select.id = 'season';
        seasons.forEach(([name]) => select.add(new Option(name, name)));
        select.onchange = resetResult;
        label.append(select);
        $('#inputs').append(label);
    }
    if (current === 5) clearCalculator();
    else resetResult();
}
window.addEventListener('hashchange', selectExercise);
selectExercise();
