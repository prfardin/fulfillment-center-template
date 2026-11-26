<?php
if(isset($_POST['message'])){
    $to      = 'info@efaservice.com';
    $subject = $_POST['name'];
    $message = $_POST['message'];
    $headers = "From: ".$_POST['name']." <".$_POST['email'].">\r\n"; $headers = "Reply-To: ".$_POST['email']."\r\n";
    $headers = "Content-Type: text/html; charset=UTF-8\r\n";
    'X-Mailer: PHP/' . phpversion();
    if(mail($to, $subject, $message, $headers)) echo json_encode(['success'=>true]);
    else echo json_encode(['success'=>false]);
    exit;
}