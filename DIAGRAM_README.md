# 阿里巴巴集团组织架构流程图

## 📊 概述

这是一个使用 Python Diagrams 库创建的阿里巴巴集团组织架构流动图，展示了集团各业务板块之间的关系和依赖。

## 🎯 图表特点

### 流动关系说明
- **红色粗线** - 集团控股关系
- **蓝色粗线** - 核心业务依赖（电商依赖支付宝提供支付服务）
- **绿色线** - 技术支撑关系（蚂蚁链提供区块链技术）
- **橙色线** - 金融科技能力输出
- **紫色线** - 用户流量流动

### 组织结构
```
阿里巴巴集团
├── 中国电商板块（淘宝、天猫等）
│   └── 依赖支付宝提供支付服务 ← 核心业务流动
├── 蚂蚁集团（原蚂蚁金服）
│   ├── 支付宝（核心支付平台）← 为电商提供支付能力
│   ├── 蚂蚁数科（科技商业化板块）
│   │   ├── 蚂蚁链（底层区块链技术）← 技术底座
│   │   ├── 鲸探（数字藏品平台）← 基于蚂蚁链
│   │   └── Jovay（Layer 2 公链）← 基于蚂蚁链
│   └── 其他业务（网商银行、蚂蚁国际等）
```

## 🚀 安装依赖

### 1. 安装 Graphviz（系统级依赖）

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install graphviz
```

**macOS:**
```bash
brew install graphviz
```

**Windows:**
下载安装包：https://graphviz.org/download/

### 2. 安装 Python 依赖
```bash
pip install -r requirements.txt
```

或者直接安装：
```bash
pip install diagrams graphviz
```

## 📦 生成流程图

运行 Python 脚本生成流程图：

```bash
python alibaba_group_structure.py
```

生成的文件：
- `alibaba_group_structure.png` - PNG 格式的流程图

## 🎨 自定义选项

### 修改图表方向
在代码中修改 `direction` 参数：
```python
direction="TB"  # Top to Bottom（从上到下）
direction="LR"  # Left to Right（从左到右）
direction="BT"  # Bottom to Top（从下到上）
direction="RL"  # Right to Left（从右到左）
```

### 修改输出格式
修改文件扩展名或使用 `outformat` 参数：
```python
with Diagram(
    "阿里巴巴集团组织架构与业务流动图",
    filename="alibaba_group_structure",
    outformat="svg",  # 可选: png, svg, pdf, dot
    show=False,
):
```

### 修改连线样式
可用的边样式：
- `style="solid"` - 实线（默认）
- `style="dashed"` - 虚线
- `style="dotted"` - 点线
- `style="bold"` - 粗线

可用的连线类型：
- `splines="ortho"` - 正交连线（直角）
- `splines="curved"` - 曲线
- `splines="spline"` - 样条曲线
- `splines="line"` - 直线

## 📚 核心概念

### 1. 集群（Cluster）
使用 `Cluster` 来组织相关的业务板块：
```python
with Cluster("蚂蚁集团"):
    alipay = Server("支付宝")
```

### 2. 节点（Node）
不同类型的节点代表不同的业务或技术组件：
- `Server` - 服务/平台
- `React` - 前端应用/用户端产品
- `Python` - 技术平台
- `Users` - 用户

### 3. 边（Edge）
使用箭头和边来表示关系：
```python
# 单向流动
node1 >> node2

# 带标签和样式
node1 >> Edge(label="依赖关系", color="blue") >> node2

# 双向关系
node1 - node2
```

## 🔧 故障排查

### 问题：ImportError: cannot import name 'Diagram'
**解决方案：**
```bash
pip install --upgrade diagrams
```

### 问题：graphviz.backend.execute.ExecutableNotFound
**解决方案：** 安装系统级 Graphviz：
```bash
# Ubuntu
sudo apt-get install graphviz

# macOS
brew install graphviz
```

### 问题：中文显示乱码
**解决方案：** 确保系统安装了中文字体，或在 graph_attr 中指定字体：
```python
graph_attr = {
    "fontname": "SimHei",  # 黑体
    # 或者
    "fontname": "Microsoft YaHei",  # 微软雅黑
}
```

## 📖 参考资源

- [Diagrams 官方文档](https://diagrams.mingrammer.com/)
- [Diagrams GitHub](https://github.com/mingrammer/diagrams)
- [Graphviz 文档](https://graphviz.org/documentation/)

## 💡 扩展建议

你可以进一步扩展这个流程图：

1. **添加更多业务板块** - 如阿里云、菜鸟网络等
2. **添加数据流** - 展示用户数据、交易数据的流动
3. **添加时间维度** - 使用不同颜色展示业务发展阶段
4. **添加指标** - 在节点上显示 GMV、用户数等关键指标
5. **创建多个视图** - 技术架构视图、业务流程视图、组织架构视图

## 📄 许可

此流程图仅用于学习和演示目的。
