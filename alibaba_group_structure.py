#!/usr/bin/env python3
"""
阿里巴巴集团组织架构流程图
使用 Python Diagrams 库创建
"""

from diagrams import Diagram, Cluster, Edge
from diagrams.custom import Custom
from diagrams.onprem.client import Users
from diagrams.onprem.compute import Server
from diagrams.programming.framework import React
from diagrams.programming.language import Python

# 配置图表属性
graph_attr = {
    "fontsize": "16",
    "bgcolor": "white",
    "pad": "0.5",
    "nodesep": "0.8",
    "ranksep": "1.0",
    "splines": "ortho",  # 使用正交连线，更清晰
}

node_attr = {
    "fontsize": "14",
    "height": "1.2",
    "width": "2.5",
}

edge_attr = {
    "fontsize": "12",
}

with Diagram(
    "阿里巴巴集团组织架构与业务流动图",
    filename="alibaba_group_structure",
    show=False,
    direction="TB",  # Top to Bottom
    graph_attr=graph_attr,
    node_attr=node_attr,
    edge_attr=edge_attr,
):

    # 阿里巴巴集团总部
    alibaba_group = Server("阿里巴巴集团")

    # 中国电商板块
    with Cluster("中国电商板块", graph_attr={"bgcolor": "lightblue"}):
        taobao = React("淘宝")
        tmall = React("天猫")
        ecommerce_others = Server("其他电商业务")

        # 电商板块内部关联
        taobao - Edge(color="gray", style="dotted") - tmall
        tmall - Edge(color="gray", style="dotted") - ecommerce_others

    # 蚂蚁集团
    with Cluster("蚂蚁集团（原蚂蚁金服）", graph_attr={"bgcolor": "lightyellow"}):

        # 核心支付平台
        alipay = Server("支付宝\n(核心支付平台)")

        # 蚂蚁数科板块
        with Cluster("蚂蚁数科\n(科技商业化板块)", graph_attr={"bgcolor": "lightgreen"}):
            antchain = Python("蚂蚁链\n(底层区块链技术)")
            jingtan = React("鲸探\n(数字藏品平台)")
            jovay = Server("Jovay\n(Layer 2 公链)")

            # 蚂蚁数科内部技术依赖关系
            antchain >> Edge(label="提供区块链技术", color="darkgreen") >> jingtan
            antchain >> Edge(label="底层技术支撑", color="darkgreen") >> jovay
            jovay >> Edge(label="Layer 2 扩展", color="green", style="dashed") >> jingtan

        # 其他蚂蚁业务
        mybank = Server("网商银行")
        ant_intl = Server("蚂蚁国际")
        other_ant = Server("其他金融业务")

        # 蚂蚁集团内部关系
        alipay >> Edge(label="金融科技支撑", color="orange") >> mybank
        alipay >> Edge(label="支付能力", color="orange") >> ant_intl

    # === 集团层面的组织关系 ===
    # 阿里巴巴集团与各板块的关系
    alibaba_group >> Edge(label="控股", color="red", penwidth="2.0") >> taobao
    alibaba_group >> Edge(label="控股", color="red", penwidth="2.0") >> tmall
    alibaba_group >> Edge(label="控股", color="red", penwidth="2.0") >> alipay

    # === 业务依赖关系（核心流动） ===
    # 电商板块依赖支付宝提供支付服务
    taobao >> Edge(label="支付服务依赖", color="blue", penwidth="2.5", style="bold") >> alipay
    tmall >> Edge(label="支付服务依赖", color="blue", penwidth="2.5", style="bold") >> alipay
    ecommerce_others >> Edge(label="支付服务", color="blue", penwidth="2.0") >> alipay

    # 用户流量流动
    users = Users("用户")
    users >> Edge(label="购物消费", color="purple") >> taobao
    users >> Edge(label="购物消费", color="purple") >> tmall
    users >> Edge(label="支付/金融服务", color="purple") >> alipay
    users >> Edge(label="数字藏品", color="purple", style="dashed") >> jingtan

print("✅ 流程图已生成！")
print("📄 输出文件: alibaba_group_structure.png")
print("\n图表说明:")
print("- 红色粗线：集团控股关系")
print("- 蓝色粗线：核心业务依赖（电商依赖支付宝）")
print("- 绿色线：技术支撑关系（区块链技术）")
print("- 橙色线：金融科技能力输出")
print("- 紫色线：用户流量流动")
