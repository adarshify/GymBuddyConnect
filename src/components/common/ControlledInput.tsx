import React from 'react';
import { Controller, Control } from 'react-hook-form';
import Input from './Input';

interface ControlledInputProps {
  control: Control<any>;
  name: string;
  [key: string]: any;
}

const ControlledInput: React.FC<ControlledInputProps> = ({
  control,
  name,
  ...props
}) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value, onBlur }, fieldState: { error } }) => (
        <Input
          value={value}
          onChangeText={onChange}
          onBlur={onBlur}
          error={error?.message}
          {...props}
        />
      )}
    />
  );
};

export default ControlledInput;