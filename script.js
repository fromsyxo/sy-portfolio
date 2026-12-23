
<script>
    

    img_list = [
        '1125-img/detail-1.png',
        '1125-img/detail-2.png',
        '1125-img/detail-3.png'
    ]
    $('.left-list li').click(function () {
        $('.left-list li').removeClass('active')
        $(this).toggleClass('active')
    })

    $('.left-list li').click(function(){
        $()
    })
    /* 오른쪽 컨텐츠 부분 */
    $('.bg').click(function () {
        $('.pop').hide()
    })

    $('.x-btn').click(function () {
        $('.pop').hide()
    })

    /* 상세페이지 팝업 */ 
    $('.container.card .item img').click(function () {
        n = $(this).index()
        console.log(n)
        $('.detail').attr({ src: img_list[n] })
        $('.pop').show()
        $('.pop .cont').scrollTop(0)
    })
    

$('header .web-project').mouseenter(function(){
        $(this).find('.web-project-li').stop().slideDown()
    })
    $('header .web-project').mouseleave(function(){
        $(this).find('.web-project-li').stop().slideUp()
    })

    $(window).mousemove(function(e){
        _x = e.clientX
        _y = e.clientY
        $('.cur').css({left:_x, top:_y})
        $('.cur2').css({left:_x, top:_y})
    })

</script>




