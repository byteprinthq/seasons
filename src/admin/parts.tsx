import type { ReactNode } from 'react';
import { Label } from '@pterodactyl/sdk';
import { svg, type Shape } from '../decor/shapes';

/** A question with its field, its help and what is wrong with it. */
export function Field({ id, label, help, error, children }: { id?: string; label: string; help?: ReactNode; error?: string; children: ReactNode }) {
    return (
        <div className='seasn-field'>
            <Label as={id ? 'label' : 'span'} {...(id ? { htmlFor: id } : {})}>
                {label}
            </Label>
            {children}
            {error ? (
                <p role='alert' className='seasn-wrong'>
                    {error}
                </p>
            ) : (
                help && <p className='seasn-help'>{help}</p>
            )}
        </div>
    );
}

/** One of a few, each in sight. The chosen one has the border. */
export function Choice<T extends string | number>({ name, label, value, options, onChange, kind }: { name: string; label: string; value: T; options: { value: T; label: string; picture?: ReactNode }[]; onChange: (value: T) => void; kind?: string }) {
    return (
        <div role='radiogroup' aria-label={label} className='seasn-choice' data-kind={kind}>
            {options.map((one) => (
                <label key={one.value} data-on={one.value === value || undefined}>
                    <input type='radio' name={name} className='seasn-hidden' checked={one.value === value} onChange={() => onChange(one.value)} />
                    {one.picture}
                    <span>{one.label}</span>
                </label>
            ))}
        </div>
    );
}

/** One of our own drawings. They are fixed text of this extension, nothing anybody typed. */
export function Drawing({ shape, box, className }: { shape: Shape; box?: string; className?: string }) {
    return <span className={className} aria-hidden dangerouslySetInnerHTML={{ __html: svg(shape, box) }} />;
}
