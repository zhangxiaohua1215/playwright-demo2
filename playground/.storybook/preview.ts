import type { Preview } from "@storybook/react";

// 引入 antd 样式
import "antd/dist/antd.less";

const preview: Preview = {
    parameters: {
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i,
            },
        },
    },
};

export default preview;

