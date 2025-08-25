import React from 'react'
import { Table, Dropdown, Space } from 'antd'
import { useState } from 'react'
import { DownOutlined } from '@ant-design/icons';


const TableComponent = (props) => {
    const {selectionType = 'checkbox', data = [], columns= [], handleDeleteManyProduct } = props
    const [rowSelectedKeys, setRowSelectedKeys] = useState([])

    // rowSelection object indicates the need for row selection
    const rowSelection = {
        onChange: (selectedRowKeys, selectedRows) => {
            setRowSelectedKeys(selectedRowKeys)
        },
        // getCheckboxProps: (record) => ({
        //     disabled: record.name === 'Disabled User', // Column configuration not to be checked
        //     name: record.name,
        // }),
    };

    const handleDeleteAll = () => {
        handleDeleteManyProduct(rowSelectedKeys);
    }

    const items = [
    {
        key: '1',
        label: (
        <a target="_blank" style={{cursor: 'pointer'}} onClick = {handleDeleteAll}>
            Xóa tất cả
        </a>
        ),
    }
    ];

    return (
        <>
            {rowSelectedKeys.length > 0 && (
                <div>
                <Dropdown menu={{ items }}>
                    <a onClick={e => e.preventDefault()}>
                    <Space>
                        Xóa
                        <DownOutlined />
                    </Space>
                    </a>
                </Dropdown>
                </div>    
            )} 
            <Table
                rowSelection={{
                type: selectionType,
                ...rowSelection,
                }}
                columns={columns}
                dataSource={data}
                {...props}
            />        
        </>  
    )
}

export default TableComponent