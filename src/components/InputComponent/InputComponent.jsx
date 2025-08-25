import React from 'react';
import { Input } from 'antd';

const InputComponent = ({ size, bordered, placeholder, style, ...rest }) => {
  // Xử lý bordered để ánh xạ sang variant
  const variant = bordered === false ? 'borderless' : 'outlined';

  return (
    <Input
      size={size}
      placeholder={placeholder}
      variant={variant}
      style={style} // Sửa cú pháp style
      {...rest}
    />
  );
};

export default InputComponent;