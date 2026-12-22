import styled, { css } from 'styled-components/macro';
import tw from 'twin.macro';

export interface Props {
    isLight?: boolean;
    hasError?: boolean;
}

const light = css<Props>`
    background: #070b14;
    border-color: rgba(148, 163, 184, 0.22);
    color: #f8fafc;

    &:focus {
        border-color: #38bdf8;
    }

    &:disabled {
        opacity: 0.6;
    }
`;

const checkboxStyle = css<Props>`
    ${tw`cursor-pointer appearance-none inline-block align-middle select-none flex-shrink-0 w-4 h-4 text-sky-400 rounded`};
    background-color: #090e1a;
    border: 1px solid rgba(148, 163, 184, 0.35);
    color-adjust: exact;
    background-origin: border-box;
    transition: all 100ms ease;

    &:checked {
        ${tw`border-transparent bg-no-repeat bg-center`};
        background-image: url("data:image/svg+xml,%3csvg viewBox='0 0 16 16' fill='white' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M5.707 7.293a1 1 0 0 0-1.414 1.414l2 2a1 1 0 0 0 1.414 0l4-4a1 1 0 0 0-1.414-1.414L7 8.586 5.707 7.293z'/%3e%3c/svg%3e");
        background-color: #0ea5e9;
        background-size: 100% 100%;
    }

    &:focus {
        ${tw`outline-none`};
        border-color: #38bdf8;
        box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.25);
    }
`;

const inputStyle = css<Props>`
    resize: none;
    ${tw`appearance-none outline-none w-full min-w-0`};
    ${tw`px-3.5 py-2.5 border rounded-lg text-sm transition-all duration-150 shadow-none focus:ring-0`};
    background: #070b14;
    border-color: rgba(148, 163, 184, 0.2);
    color: #f1f5f9;

    &::placeholder {
        color: #64748b;
    }

    &:hover:not(:disabled):not(:read-only) {
        border-color: rgba(148, 163, 184, 0.38);
    }

    & + .input-help {
        ${tw`mt-1.5 text-xs`};
        ${(props) => (props.hasError ? tw`text-rose-400` : tw`text-neutral-400`)};
    }

    &:required,
    &:invalid {
        ${tw`shadow-none`};
    }

    &:not(:disabled):not(:read-only):focus {
        border-color: ${(props) => (props.hasError ? '#fb7185' : '#38bdf8')};
        box-shadow: ${(props) =>
            props.hasError ? '0 0 0 3px rgba(244, 63, 94, 0.22)' : '0 0 0 3px rgba(56, 189, 248, 0.2)'};
    }

    &:disabled {
        ${tw`opacity-60 cursor-not-allowed`};
    }

    ${(props) => props.isLight && light};
    ${(props) => props.hasError && tw`text-rose-100 border-rose-500 hover:border-rose-400`};
`;

const Input = styled.input<Props>`
    &:not([type='checkbox']):not([type='radio']) {
        ${inputStyle};
    }

    &[type='checkbox'],
    &[type='radio'] {
        ${checkboxStyle};

        &[type='radio'] {
            ${tw`rounded-full`};
        }
    }
`;
const Textarea = styled.textarea<Props>`
    ${inputStyle}
`;

export { Textarea };
export default Input;
