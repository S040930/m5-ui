/**
 * Component - 组件基类
 * 实现组合模式的基础接口
 */
class Component {
    constructor(renderer) {
        this.renderer = renderer;
        this.children = [];
        this.isActive = true;
        this.props = {};
    }

    // 添加子组件
    add(child) {
        if (child instanceof Component) {
            this.children.push(child);
        }
        return this;
    }

    // 移除子组件
    remove(child) {
        const index = this.children.indexOf(child);
        if (index > -1) {
            this.children.splice(index, 1);
        }
        return this;
    }

    // 获取子组件
    getChild(index) {
        return this.children[index];
    }

    // 获取所有子组件
    getChildren() {
        return this.children;
    }

    // 设置属性
    setProps(props) {
        this.props = { ...this.props, ...props };
        return this;
    }

    // 获取属性
    getProps() {
        return this.props;
    }

    // 设置活动状态
    setActive(active) {
        this.isActive = active;
        return this;
    }

    // 检查是否活动
    getActive() {
        return this.isActive;
    }

    // 更新方法（需要子类实现）
    update(deltaTime, state, frameInfo) {
        // 递归更新子组件
        this.children.forEach(child => {
            if (child.getActive()) {
                child.update(deltaTime, state, frameInfo);
            }
        });
    }

    // 渲染方法（需要子类实现）
    render(hue, frameInfo) {
        // 递归渲染子组件
        this.children.forEach(child => {
            if (child.getActive()) {
                child.render(hue, frameInfo);
            }
        });
    }

    // 重置方法
    reset() {
        this.children.forEach(child => child.reset());
    }

    // 生命周期方法
    componentDidMount() {
        this.children.forEach(child => child.componentDidMount());
    }

    componentWillUnmount() {
        this.children.forEach(child => child.componentWillUnmount());
    }

    // 获取渲染器
    getRenderer() {
        return this.renderer;
    }

    // 获取尺寸信息
    getDimensions() {
        return this.renderer ? this.renderer.getDimensions() : { width: 0, height: 0 };
    }
}

/**
 * Composite - 组合组件
 * 专门用于管理多个子组件的容器
 */
class Composite extends Component {
    constructor(renderer) {
        super(renderer);
        this.name = 'Composite';
    }

    // 批量添加组件
    addAll(components) {
        components.forEach(component => this.add(component));
        return this;
    }

    // 按名称查找组件
    findByName(name) {
        if (this.name === name) return this;
        for (const child of this.children) {
            const result = child.findByName(name);
            if (result) return result;
        }
        return null;
    }

    // 按类型查找组件
    findByType(type) {
        if (this instanceof type) return this;
        for (const child of this.children) {
            const result = child.findByType(type);
            if (result) return result;
        }
        return null;
    }

    // 遍历所有组件
    traverse(callback) {
        callback(this);
        this.children.forEach(child => child.traverse(callback));
    }
}
